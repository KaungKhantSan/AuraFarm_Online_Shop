import { Router } from "express";
import {
  CreateOrderSession,
  sessionCompleted,
} from "../controllers/OrderCreate";
import { protect } from "../middlewares/authMiddleware";
import { validateRequest } from "../middlewares/ProductValidate";
import { sessionValidator, validateOrder } from "../validators/Order";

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

export default router;
