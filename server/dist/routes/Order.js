"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const OrderCreate_1 = require("../controllers/OrderCreate");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const ProductValidate_1 = require("../middlewares/ProductValidate");
const Order_1 = require("../validators/Order");
const router = (0, express_1.Router)();
router.post("/create-order", authMiddleware_1.protect, Order_1.validateOrder, ProductValidate_1.validateRequest, OrderCreate_1.CreateOrderSession);
router.get("/order-success/:session_id", authMiddleware_1.protect, Order_1.sessionValidator, ProductValidate_1.validateRequest, OrderCreate_1.sessionCompleted);
router.get("/orders", authMiddleware_1.protect, OrderCreate_1.getOrderByUserId);
router.get("/orders/all", authMiddleware_1.protect, authMiddleware_1.isAdmin, OrderCreate_1.getAllOrder);
router.patch("/orders/:orderId", Order_1.orderIdValidator, Order_1.orderStatusValidator, ProductValidate_1.validateRequest, authMiddleware_1.protect, authMiddleware_1.isAdmin, OrderCreate_1.updateOrderStatus);
exports.default = router;
//# sourceMappingURL=Order.js.map