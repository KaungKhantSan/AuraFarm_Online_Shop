"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderStatusValidator = exports.orderIdValidator = exports.sessionValidator = exports.validateOrder = void 0;
const express_validator_1 = require("express-validator");
// Prices and totals are recomputed on the server from the database, so the
// client only needs to tell us *what* it wants to buy, not what it costs.
exports.validateOrder = [
    (0, express_validator_1.body)("items")
        .isArray({ min: 1 })
        .withMessage("Items must be an array and contain at least one item"),
    (0, express_validator_1.body)("items.*.productId")
        .exists({ checkFalsy: true })
        .withMessage("Product ID is required for each item")
        .isMongoId()
        .withMessage("Invalid product ID format"),
    (0, express_validator_1.body)("items.*.quantity")
        .isInt({ min: 1 })
        .withMessage("Quantity must be an integer of at least 1"),
    (0, express_validator_1.body)("items.*.size").trim().notEmpty().withMessage("Size is required"),
    (0, express_validator_1.body)("items.*.color").trim().notEmpty().withMessage("Color is required"),
];
exports.sessionValidator = [
    (0, express_validator_1.param)("session_id").notEmpty().withMessage("Valid session id required."),
];
exports.orderIdValidator = [
    (0, express_validator_1.param)("orderId").isMongoId().withMessage("Invalid order id"),
];
exports.orderStatusValidator = [
    (0, express_validator_1.body)("status")
        .isIn(["pending", "paid", "shipped", "delivered", "cancelled"])
        .withMessage("Invalid order status"),
];
//# sourceMappingURL=Order.js.map