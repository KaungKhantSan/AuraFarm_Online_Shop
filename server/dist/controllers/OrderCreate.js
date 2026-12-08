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
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const stripe_1 = __importDefault(require("stripe"));
const orderSchema_1 = __importDefault(require("../models/orderSchema"));
const tempCart_1 = __importDefault(require("../models/tempCart"));
//@route method - POST | path - api/create-order
//@desc create order and checkout session
//@access private/Login User
const stripe = new stripe_1.default(process.env.STRIPE_SECRET, {
    apiVersion: "2026-11-18.endive",
});
exports.CreateOrderSession = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { items, bill } = req.body;
    const customer = req.user;
    const line_items = items.map((item) => ({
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
    const tempCart = yield tempCart_1.default.create({
        items,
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
            customer: (_a = customer === null || customer === void 0 ? void 0 : customer.email) === null || _a === void 0 ? void 0 : _a.toString(),
            tempCartId: tempCart.id,
        },
    });
    res.status(200).json({ url: session.url });
}));
//@route method - POST | path - api/order-success/session_id
//@desc Got to purchase success page
//@access private/Login User
exports.sessionCompleted = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const session_id = req.params.session_id;
    if (typeof session_id !== "string") {
        res.send(400);
        throw new Error("Session id is not string.");
    }
    const session = yield stripe.checkout.sessions.retrieve(session_id);
    if (!session || session.payment_status !== "paid") {
        res.send(403);
        throw new Error("Payment not completed.");
    }
    const order = yield orderSchema_1.default.findOne({ stripeSessionId: session.id });
    if (!order) {
        res.status(400);
        throw new Error("Order not found.");
    }
    res.status(200).json(order);
}));
//@route method - GET | path - api/orders
//@desc Ger order by current user ID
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
    const orders = yield orderSchema_1.default.find().sort({ createAt: -1 });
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
        throw new Error("No order found");
    }
    res.status(200).json(updateOrder);
}));
//# sourceMappingURL=OrderCreate.js.map