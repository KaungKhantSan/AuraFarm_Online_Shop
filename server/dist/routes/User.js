"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const User_1 = require("../controllers/User");
const User_2 = require("../validators/User");
const UserValidate_1 = require("../middlewares/UserValidate");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const rateLimit_1 = require("../middlewares/rateLimit");
const router = (0, express_1.Router)();
router.post("/register", (0, rateLimit_1.rateLimit)({ keyPrefix: "register", max: 10 }), User_2.UserValidator, UserValidate_1.validateUser, User_1.RegisterUser);
router.post("/login", (0, rateLimit_1.rateLimit)({ keyPrefix: "login", max: 10 }), User_2.LoginValidator, UserValidate_1.validateUser, User_1.LoginUser);
router.post("/logout", User_1.LogoutUser);
router.post("/upload", authMiddleware_1.protect, User_2.ProfilePictureValidator, UserValidate_1.validateUser, User_1.UploadAvatar);
router.get("/me", authMiddleware_1.protect, User_1.GetUserInfo);
router.get("/users", authMiddleware_1.protect, authMiddleware_1.isAdmin, User_1.getAllUsers);
router.post("/emailUpdate", authMiddleware_1.protect, User_2.EmailUpdateValidator, UserValidate_1.validateUser, User_1.emailUpdate);
router.post("/userNameUpdate", authMiddleware_1.protect, User_2.UserNameUpdateSchema, UserValidate_1.validateUser, User_1.userNameUpdate);
router.post("/passwordUpdate", authMiddleware_1.protect, User_2.PasswordUpdateSchema, UserValidate_1.validateUser, User_1.passwordUpdate);
router.post("/forgotPasswordReset", (0, rateLimit_1.rateLimit)({ keyPrefix: "forgot", max: 5 }), User_2.passwordResetEmailSchema, UserValidate_1.validateUser, User_1.passwordForgotReset);
// Password reset links are opened by users who are NOT logged in, so this
// route must stay public (previously it sat behind `protect` and always 401'd).
router.post("/reset-password/:token", User_2.forgotPasswordSchema, UserValidate_1.validateUser, User_1.resetForgotPassword);
exports.default = router;
//# sourceMappingURL=User.js.map