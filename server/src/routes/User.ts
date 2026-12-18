import { Router } from "express";
import {
  emailUpdate,
  getAllUsers,
  GetUserInfo,
  LoginUser,
  LogoutUser,
  passwordForgotReset,
  passwordUpdate,
  RegisterUser,
  resetForgotPassword,
  UploadAvatar,
  userNameUpdate,
} from "../controllers/User";
import {
  EmailUpdateValidator,
  forgotPasswordSchema,
  LoginValidator,
  passwordResetEmailSchema,
  PasswordUpdateSchema,
  ProfilePictureValidator,
  UserNameUpdateSchema,
  UserValidator,
} from "../validators/User";
import { validateUser } from "../middlewares/UserValidate";
import { protect, isAdmin } from "../middlewares/authMiddleware";
import { rateLimit } from "../middlewares/rateLimit";

const router = Router();

router.post(
  "/register",
  rateLimit({ keyPrefix: "register", max: 10 }),
  UserValidator,
  validateUser,
  RegisterUser,
);
router.post(
  "/login",
  rateLimit({ keyPrefix: "login", max: 10 }),
  LoginValidator,
  validateUser,
  LoginUser,
);
router.post("/logout", LogoutUser);

router.post(
  "/upload",
  protect,
  ProfilePictureValidator,
  validateUser,
  UploadAvatar,
);

router.get("/me", protect, GetUserInfo);
router.get("/users", protect, isAdmin, getAllUsers);
router.post(
  "/emailUpdate",
  protect,
  EmailUpdateValidator,
  validateUser,
  emailUpdate,
);
router.post(
  "/userNameUpdate",
  protect,
  UserNameUpdateSchema,
  validateUser,
  userNameUpdate,
);
router.post(
  "/passwordUpdate",
  protect,
  PasswordUpdateSchema,
  validateUser,
  passwordUpdate,
);
router.post(
  "/forgotPasswordReset",
  rateLimit({ keyPrefix: "forgot", max: 5 }),
  passwordResetEmailSchema,
  validateUser,
  passwordForgotReset,
);

// Password reset links are opened by users who are NOT logged in, so this
// route must stay public (previously it sat behind `protect` and always 401'd).
router.post(
  "/reset-password/:token",
  forgotPasswordSchema,
  validateUser,
  resetForgotPassword,
);
export default router;
