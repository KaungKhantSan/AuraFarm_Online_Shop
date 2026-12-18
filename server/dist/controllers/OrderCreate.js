"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrderStatus = exports.getAllOrder = exports.getOrderByUserId = exports.sessionCompleted = exports.CreateOrderSession = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const stripe_1 = __importDefault(require("stripe"));
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const orderSchema_1 = __importDefault(require("../models/orderSchema"));
const tempCart_1 = __importDefault(require("../models/tempCart"));
const productSchema_1 = require("../models/productSchema");
dotenv_1.default.config({ path: ".env" });
//@route method - POST | path - api/create-order
//@desc create order and checkout session
//@access private/Login User
const stripe = new stripe_1.default(process.env.STRIPE_SECRET, {
    apiVersion: "2026-11-18.endive",
});
exports.CreateOrderSession = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const { items } = req.body;
    const customer = req.user;
    if (!Array.isArray(items) || items.length === 0) {
        res.status(400);
        throw new Error("Your cart is empty.");
    }
    // Never trust prices coming from the client. Look every product up and
    // rebuild the order from prices stored in the database.
    const productIds = items.map((item) => item.productId);
    const products = yield productSchema_1.Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map((p) => [String(p._id), p]));
    const safeItems = [];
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
            productId: product._id,
            name: product.name,
            price: product.price,
            quantity,
            size: item.size,
            color: item.color,
        });
    }
    const bill = safeItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    // The same product can appear more than once (different colour/size), so
    // check the total quantity per product against stock.
    const quantityByProduct = new Map();
    for (const item of safeItems) {
        const key = String(item.productId);
        quantityByProduct.set(key, ((_a = quantityByProduct.get(key)) !== null && _a !== void 0 ? _a : 0) + item.quantity);
    }
    for (const [productId, totalQuantity] of quantityByProduct) {
        const product = productMap.get(productId);
        if (!product)
            continue;
        if (product.instock_count < totalQuantity) {
            res.status(400);
            throw new Error(product.instock_count === 0
                ? `${product.name} is out of stock.`
                : `Only ${product.instock_count} of ${product.name} left in stock.`);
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
    const tempCart = yield tempCart_1.default.create({
        items: safeItems,
        userId: customer === null || customer === void 0 ? void 0 : customer._id,
    });
    const session = yield stripe.checkout.sessions.create({
        allowed_payment_method_types: ["card"],
        line_items,
        mode: "payment",
        success_url: `${process.env.CLIENT_URL}/order-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.CLIENT_URL}/order-cancelled`,
        metadata: {
            customerId: customer === null || customer === void 0 ? void 0 : customer._id.toString(),
            bill: bill.toString(),
            customer: (_b = customer === null || customer === void 0 ? void 0 : customer.email) === null || _b === void 0 ? void 0 : _b.toString(),
            tempCartId: tempCart.id,
        },
    });
    res.status(200).json({ url: session.url });
}));
//@route method - GET | path - api/order-success/session_id
//@desc Got to purchase success page
//@access private/Login User
exports.sessionCompleted = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const session_id = req.params.session_id;
    if (typeof session_id !== "string") {
        res.status(400);
        throw new Error("Session id must be a string.");
    }
    const session = yield stripe.checkout.sessions.retrieve(session_id);
    if (!session || session.payment_status !== "paid") {
        res.status(403);
        throw new Error("Payment not completed.");
    }
    const order = yield orderSchema_1.default.findOne({ stripeSessionId: session.id });
    if (!order) {
        res.status(404);
        throw new Error("Order not found.");
    }
    // Only the buyer (or an admin) may read the order.
    if (((_a = req.user) === null || _a === void 0 ? void 0 : _a.role) !== "admin" &&
        String(order.userId) !== String((_b = req.user) === null || _b === void 0 ? void 0 : _b._id)) {
        res.status(403);
        throw new Error("You are not allowed to view this order.");
    }
    res.status(200).json(order);
}));
//@route method - GET | path - api/orders
//@desc Get orders for current user
//@access private/Login User
exports.getOrderByUserId = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
    const orders = yield orderSchema_1.default.find({ userId }).sort({ createdAt: -1 });
    res.status(200).json(orders);
}));
//@route method - GET | path - api/orders/all
//@desc Get all order
//@access private/Login User
exports.getAllOrder = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const orders = yield orderSchema_1.default.find().sort({ createdAt: -1 });
    res.status(200).json(orders);
}));
//@route method - PATCH | path - api/orders/:orderId
//@desc Change order status
//@access private/Login User
exports.updateOrderStatus = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { orderId } = req.params;
    const { status } = req.body;
    const updateOrder = yield orderSchema_1.default.findByIdAndUpdate(orderId, { status }, { new: true });
    if (!updateOrder) {
        res.status(404);
        throw new Error("No order found with that id.");
    }
    res.status(200).json(updateOrder);
}));
//# sourceMappingURL=OrderCreate.js.map