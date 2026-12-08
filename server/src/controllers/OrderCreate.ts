import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import aysncHandler from "../utils/asyncHandler";
import Stripe from "stripe";
import Order, { OrderItem } from "../models/orderSchema";
import TempCart from "../models/tempCart";

//@route method - POST | path - api/create-order
//@desc create order and checkout session
//@access private/Login User

const stripe = new Stripe(process.env.STRIPE_SECRET!, {
  apiVersion: "2026-11-18.endive",
});

export const CreateOrderSession = aysncHandler(
  async (req: AuthRequest, res: Response) => {
    const { items, bill } = req.body;
    const customer = req.user;

    const line_items = items.map((item: OrderItem) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: item.name,
          metadata: {
            productId: item.productId,
            color: item.color,
            size: item.size,
          },
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    }));

    const tempCart = await TempCart.create({
      items,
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

//@route method - POST | path - api/order-success/session_id
//@desc Got to purchase success page
//@access private/Login User

export const sessionCompleted = aysncHandler(
  async (req: Request, res: Response) => {
    const session_id = req.params.session_id;
    if (typeof session_id !== "string") {
      res.send(400);
      throw new Error("Session id is not string.");
    }
    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (!session || session.payment_status !== "paid") {
      res.send(403);
      throw new Error("Payment not completed.");
    }
    const order = await Order.findOne({ stripeSessionId: session.id });

    if (!order) {
      res.status(400);
      throw new Error("Order not found.");
    }

    res.status(200).json(order);
  },
);

//@route method - GET | path - api/orders
//@desc Ger order by current user ID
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
  const orders = await Order.find().sort({ createAt: -1 });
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
      throw new Error("No order found");
    }
    res.status(200).json(updateOrder);
  },
);
