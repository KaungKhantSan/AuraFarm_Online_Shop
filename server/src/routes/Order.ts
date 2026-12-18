import { Router } from "express";
import {
  CreateOrderSession,
  getAllOrder,
  getOrderByUserId,
  sessionCompleted,
  updateOrderStatus,
} from "../controllers/OrderCreate";
import { isAdmin, protect } from "../middlewares/authMiddleware";
import { validateRequest } from "../middlewares/ProductValidate";
import {
  orderIdValidator,
  orderStatusValidator,
  sessionValidator,
  validateOrder,
} from "../validators/Order";

const router = Router();

router.post(
  "/create-order",
  protect,
  validateOrder,
  validateRequest,
  CreateOrderSession,
);

router.get(
  "/order-success/:session_id",
  protect,
  sessionValidator,
  validateRequest,
  sessionCompleted,
);

router.get("/orders", protect, getOrderByUserId);
router.get("/orders/all", protect, isAdmin, getAllOrder);
router.patch(
  "/orders/:orderId",
  protect,
  isAdmin,
  orderIdValidator,
  orderStatusValidator,
  validateRequest,
  updateOrderStatus,
);

export default router;
