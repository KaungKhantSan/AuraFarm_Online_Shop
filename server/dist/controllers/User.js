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
exports.resetForgotPassword = exports.passwordForgotReset = exports.getAllUsers = exports.passwordUpdate = exports.userNameUpdate = exports.emailUpdate = exports.GetUserInfo = exports.UploadAvatar = exports.LogoutUser = exports.LoginUser = exports.RegisterUser = void 0;
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const userSchema_1 = require("../models/userSchema");
const generateToken_1 = __importDefault(require("../utils/generateToken"));
const cloudinary_1 = require("../utils/cloudinary");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const sendEmail_1 = require("../utils/sendEmail");
const emailTemplate_1 = require("../utils/emailTemplate");
const crypto_1 = __importDefault(require("crypto"));
//@route method - POST | path - api/register
//@desc Create New User
//@access Public
exports.RegisterUser = (0, asyncHandler_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { username, email, password } = req.body;
    const existingUser = yield userSchema_1.User.findOne({
        email: String(email).toLowerCase().trim(),
    });
    if (existingUser) {
        res.status(409);
        throw new Error("An account with this email already exists.");
    }
    const new_User = yield userSchema_1.User.create({
        username,
        email,
        password,
    });
    if (new_User) {
        res.status(201).json({
            _id: new_User._id,
            username: new_User.username,
            email: new_User.email,
        });
    }
}));
//@route method - POST | path - api/login
//@desc Login User
//@access Public
exports.LoginUser = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, password } = req.body;
    const existingUser = yield userSchema_1.User.findOne({
        email: String(email).toLowerCase().trim(),
    });
    if (existingUser && (yield existingUser.MatchPassword(password))) {
        (0, generateToken_1.default)(res, existingUser._id);
        res.status(200).json({
            _id: existingUser._id,
        });
    }
    else {
        res.status(401);
        throw new Error("Email or password is incorrect.");
    }
}));
//@route method - POST | path - api/logout
//@desc Logout User
//@access Public
exports.LogoutUser = (0, asyncHandler_1.default)((_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
    });
    res.status(200).json({ message: "You have been logged out." });
}));
//@route method - POST | path - api/upload
//desc upload profile picture
//@access private
exports.UploadAvatar = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { user } = req;
    const { image_url } = req.body;
    const userDoc = yield userSchema_1.User.findById(user === null || user === void 0 ? void 0 : user._id);
    if (!userDoc) {
        res.status(404);
        throw new Error("User not found.");
    }
    const currentAvatar = (_a = userDoc.avatar) === null || _a === void 0 ? void 0 : _a[0];
    if (currentAvatar === null || currentAvatar === void 0 ? void 0 : currentAvatar.public_alt) {
        yield (0, cloudinary_1.deleteImage)(currentAvatar.public_alt);
    }
    const response = yield (0, cloudinary_1.uploadSingleImage)(image_url, "AuraFarming/avatar");
    userDoc.avatar = [
        {
            url: response.image_url,
            public_alt: response.public_alt,
        },
    ];
    yield userDoc.save();
    res.status(201).json({ message: "Profile picture updated." });
}));
//@route method - GET | path - api/me
//desc get userInfo
//@access private
exports.GetUserInfo = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { user } = req;
    const userDoc = yield userSchema_1.User.findById(user === null || user === void 0 ? void 0 : user._id).select("-password -resetPasswordToken -resetPasswordTokenExpire");
    if (!userDoc) {
        res.status(404);
        throw new Error("User not found.");
    }
    res.status(200).json(userDoc);
}));
//@route method - POST | path - api/emailUpdate
//desc Update Email
//access Private
exports.emailUpdate = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { user } = req;
    const { email } = req.body;
    const normalizedEmail = String(email).toLowerCase().trim();
    const existingUser = yield userSchema_1.User.findOne({ email: normalizedEmail });
    if (existingUser && String(existingUser._id) !== String(user === null || user === void 0 ? void 0 : user._id)) {
        res.status(409);
        throw new Error("That email is already used by another account.");
    }
    yield userSchema_1.User.findByIdAndUpdate(user === null || user === void 0 ? void 0 : user._id, { email: normalizedEmail });
    res.status(200).json({ message: "Email updated." });
}));
//@route method - POST | path - api/userNameUpdate
//desc Update Username
//access Private
exports.userNameUpdate = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { user } = req;
    const { username } = req.body;
    yield userSchema_1.User.findByIdAndUpdate(user === null || user === void 0 ? void 0 : user._id, { username });
    res.status(200).json({ message: "Username updated." });
}));
//@route method - POST | path - api/passwordUpdate
//desc Update new password
//access Private
exports.passwordUpdate = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { user } = req;
    const { oldPassword, newPassword } = req.body;
    const existingUser = yield userSchema_1.User.findById(user === null || user === void 0 ? void 0 : user._id).select("+password");
    if (!existingUser) {
        res.status(404);
        throw new Error("User not found.");
    }
    const isPasswordMatched = yield bcryptjs_1.default.compare(oldPassword, existingUser.password);
    if (!isPasswordMatched) {
        res.status(400);
        throw new Error("Your current password is incorrect.");
    }
    existingUser.password = newPassword;
    yield existingUser.save();
    res.status(200).json({ message: "Password updated." });
}));
exports.getAllUsers = (0, asyncHandler_1.default)((_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const users = yield userSchema_1.User.find()
        .select("-password -resetPasswordToken -resetPasswordTokenExpire")
        .sort({ createdAt: -1 });
    res.status(200).json(users);
}));
//@route method - POST | path - api/forgotPasswordReset
//desc send reset forgot password email
//@access Public
exports.passwordForgotReset = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { email } = req.body;
    const existingUser = yield userSchema_1.User.findOne({
        email: String(email).toLowerCase().trim(),
    });
    // Respond the same way whether or not the account exists, so this endpoint
    // cannot be used to discover which emails are registered.
    const genericMessage = "If an account exists for that email, a reset link is on its way.";
    if (existingUser) {
        const token = existingUser.generateResetPasswordToken();
        yield existingUser.save();
        const resetPasswordUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
        const body = (0, emailTemplate_1.forgetPasswordEmailTemplate)(resetPasswordUrl);
        try {
            yield (0, sendEmail_1.sendEmail)({
                receiver_mail: existingUser.email,
                subject: "Reset your password — Aura Farming",
                body,
            });
        }
        catch (error) {
            existingUser.resetPasswordToken = undefined;
            existingUser.resetPasswordTokenExpire = undefined;
            yield existingUser.save();
            res.status(500);
            throw new Error("Could not send the reset email. Try again later.");
        }
    }
    res.status(200).json({ message: genericMessage });
}));
//@route method - POST | path - api/reset-password/token
//desc reset the forgot password
//access Public
exports.resetForgotPassword = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { token } = req.params;
    const { newPassword } = req.body;
    const hashedToken = crypto_1.default
        .createHash("sha256")
        .update(token)
        .digest("hex");
    const user = yield userSchema_1.User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordTokenExpire: { $gt: Date.now() },
    });
    if (!user) {
        res.status(400);
        throw new Error("This reset link is invalid or has expired.");
    }
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordTokenExpire = undefined;
    yield user.save();
    res.status(200).json({ message: "Password changed. You can now log in." });
}));
//# sourceMappingURL=User.js.map