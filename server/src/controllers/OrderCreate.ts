import dotenv from "dotenv";
import { Request, Response } from "express";
import { Types } from "mongoose";
import Stripe from "stripe";
import { AuthRequest } from "../middlewares/authMiddleware";
import aysncHandler from "../utils/asyncHandler";
import Order, { OrderItem } from "../models/orderSchema";
import TempCart from "../models/tempCart";
import { Product } from "../models/productSchema";

dotenv.config({ path: ".env" });

//@route method - POST | path - api/create-order
//@desc create order and checkout session
//@access private/Login User

const stripe = new Stripe(process.env.STRIPE_SECRET!, {
  apiVersion: "2026-11-18.endive",
});

export const CreateOrderSession = aysncHandler(
  async (req: AuthRequest, res: Response) => {
    const { items } = req.body as { items: OrderItem[] };
    const customer = req.user;

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400);
      throw new Error("Your cart is empty.");
    }

    // Never trust prices coming from the client. Look every product up and
    // rebuild the order from prices stored in the database.
    const productIds = items.map((item) => item.productId);
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map((p) => [String(p._id), p]));

    const safeItems: OrderItem[] = [];

    for (const item of items) {
      const product = productMap.get(String(item.productId));

      if (!product) {
        res.status(400);
        throw new Error(`Product is no longer available: ${item.name}`);
      }

      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        res.status(400);
        throw new Error(`Invalid quantity for ${product.name}.`);
      }

      safeItems.push({
        productId: product._id as Types.ObjectId,
        name: product.name,
        price: product.price,
        quantity,
        size: item.size,
        color: item.color,
      });
    }

    const bill = safeItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    // The same product can appear more than once (different colour/size), so
    // check the total quantity per product against stock.
    const quantityByProduct = new Map<string, number>();
    for (const item of safeItems) {
      const key = String(item.productId);
      quantityByProduct.set(
        key,
        (quantityByProduct.get(key) ?? 0) + item.quantity,
      );
    }

    for (const [productId, totalQuantity] of quantityByProduct) {
      const product = productMap.get(productId);
      if (!product) continue;

      if (product.instock_count < totalQuantity) {
        res.status(400);
        throw new Error(
          product.instock_count === 0
            ? `${product.name} is out of stock.`
            : `Only ${product.instock_count} of ${product.name} left in stock.`,
        );
      }
    }

    const line_items = safeItems.map((item) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: item.name,
          metadata: {
            productId: String(item.productId),
            color: item.color,
            size: item.size,
          },
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    }));

    const tempCart = await TempCart.create({
      items: safeItems,
      userId: customer?._id!,
    });

    const session = await stripe.checkout.sessions.create({
      allowed_payment_method_types: ["card"],
      line_items,
      mode: "payment",
      success_url: `${process.env.CLIENT_URL}/order-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/order-cancelled`,
      metadata: {
        customerId: customer?._id.toString()!,
        bill: bill.toString(),
        customer: customer?.email?.toString()!,
        tempCartId: tempCart.id,
      },
    });

    res.status(200).json({ url: session.url });
  },
);

//@route method - GET | path - api/order-success/session_id
//@desc Got to purchase success page
//@access private/Login User

export const sessionCompleted = aysncHandler(
  async (req: AuthRequest, res: Response) => {
    const session_id = req.params.session_id;

    if (typeof session_id !== "string") {
      res.status(400);
      throw new Error("Session id must be a string.");
    }

    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (!session || session.payment_status !== "paid") {
      res.status(403);
      throw new Error("Payment not completed.");
    }

    const order = await Order.findOne({ stripeSessionId: session.id });

    if (!order) {
      res.status(404);
      throw new Error("Order not found.");
    }

    // Only the buyer (or an admin) may read the order.
    if (
      req.user?.role !== "admin" &&
      String(order.userId) !== String(req.user?._id)
    ) {
      res.status(403);
      throw new Error("You are not allowed to view this order.");
    }

    res.status(200).json(order);
  },
);

//@route method - GET | path - api/orders
//@desc Get orders for current user
//@access private/Login User

export const getOrderByUserId = aysncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user?._id!;
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });
    res.status(200).json(orders);
  },
);

//@route method - GET | path - api/orders/all
//@desc Get all order
//@access private/Login User

export const getAllOrder = aysncHandler(async (req: Request, res: Response) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.status(200).json(orders);
});

//@route method - PATCH | path - api/orders/:orderId
//@desc Change order status
//@access private/Login User

export const updateOrderStatus = aysncHandler(
  async (req: Request, res: Response) => {
    const { orderId } = req.params;
    const { status } = req.body;

    const updateOrder = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true },
    );

    if (!updateOrder) {
      res.status(404);
      throw new Error("No order found with that id.");
    }
    res.status(200).json(updateOrder);
  },
);
