import { body, param, ValidationChain } from "express-validator";

// Prices and totals are recomputed on the server from the database, so the
// client only needs to tell us *what* it wants to buy, not what it costs.
export const validateOrder: ValidationChain[] = [
  body("items")
    .isArray({ min: 1 })
    .withMessage("Items must be an array and contain at least one item"),

  body("items.*.productId")
    .exists({ checkFalsy: true })
    .withMessage("Product ID is required for each item")
    .isMongoId()
    .withMessage("Invalid product ID format"),

  body("items.*.quantity")
    .isInt({ min: 1 })
    .withMessage("Quantity must be an integer of at least 1"),

  body("items.*.size").trim().notEmpty().withMessage("Size is required"),

  body("items.*.color").trim().notEmpty().withMessage("Color is required"),
];

export const sessionValidator: ValidationChain[] = [
  param("session_id").notEmpty().withMessage("Valid session id required."),
];

export const orderIdValidator = [
  param("orderId").isMongoId().withMessage("Invalid order id"),
];

export const orderStatusValidator = [
  body("status")
    .isIn(["pending", "paid", "shipped", "delivered", "cancelled"])
    .withMessage("Invalid order status"),
];
