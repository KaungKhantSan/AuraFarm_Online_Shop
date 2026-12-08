"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderStatusValidator = exports.orderIdValidator = exports.sessionValidator = exports.validateOrder = void 0;
const express_validator_1 = require("express-validator");
exports.validateOrder = [
    // Validate items array
    (0, express_validator_1.body)("items")
        .isArray({ min: 1 })
        .withMessage("Items must be an array and contain at least one item"),
    // Validate fields inside each item in the array
    (0, express_validator_1.body)("items.*.productId")
        .exists({ checkFalsy: true })
        .withMessage("Product ID is required for each item")
        .isMongoId()
        .withMessage("Invalid product ID format"),
    (0, express_validator_1.body)("items.*.name")
        .trim()
        .notEmpty()
        .withMessage("Product name is required"),
    (0, express_validator_1.body)("items.*.price")
        .isFloat({ min: 0 })
        .withMessage("Price must be a number greater than or equal to 0"),
    (0, express_validator_1.body)("items.*.quantity")
        .isInt({ min: 1 })
        .withMessage("Quantity must be an integer of at least 1"),
    (0, express_validator_1.body)("items.*.size").trim().notEmpty().withMessage("Size is required"),
    (0, express_validator_1.body)("items.*.color").trim().notEmpty().withMessage("Color is required"),
    // Validate bill
    (0, express_validator_1.body)("bill")
        .isFloat({ min: 0 })
        .withMessage("Bill must be a positive number"),
    // Validate optional Stripe fields
    (0, express_validator_1.body)("paymentIntentId")
        .optional()
        .isString()
        .withMessage("Payment Intent ID must be a string"),
    (0, express_validator_1.body)("stripeSessionId")
        .optional()
        .isString()
        .withMessage("Stripe Session ID must be a string"),
];
exports.sessionValidator = [
    (0, express_validator_1.param)("session_id").notEmpty().withMessage("Valid session id required."),
];
exports.orderIdValidator = [
    (0, express_validator_1.param)("orderId").isMongoId().withMessage("Invaild order id"),
];
exports.orderStatusValidator = [
    (0, express_validator_1.body)("status")
        .isIn(["pending", "paid", "shipped", "delivered", "cancelled"])
        .withMessage("Invaild order status"),
];
//# sourceMappingURL=Order.js.map