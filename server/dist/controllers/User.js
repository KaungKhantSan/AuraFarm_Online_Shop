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
exports.resetForgotPassword = exports.passwordForgotReset = exports.passwordUpdate = exports.userNameUpdate = exports.emailUpdate = exports.GetUserInfo = exports.UploadAvatar = exports.LogoutUser = exports.LoginUser = exports.RegisterUser = void 0;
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
    const existingUser = yield userSchema_1.User.findOne({ email });
    if (existingUser) {
        res.status(401);
        throw new Error("User is already existed with this Email.");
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
    const existingUser = yield userSchema_1.User.findOne({ email });
    if (existingUser && (yield existingUser.MatchPassword(password))) {
        //token
        (0, generateToken_1.default)(res, existingUser._id);
        res.status(201).json({
            _id: existingUser._id,
        });
    }
    else {
        res.status(401);
        throw new Error("User is not Found with this Credentials.");
    }
}));
//@route method - POST | path - api/logout
//@desc Logout User
//@access Public
exports.LogoutUser = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.cookie("token", "", {
        httpOnly: true,
        expires: new Date(0),
    });
    res.status(200).json({ message: "User is Logout." });
}));
//@route method - POST | path - api/upload
//desc upload profile picture
//@access private
exports.UploadAvatar = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { user } = req;
    const { image_url } = req.body;
    const userDoc = yield userSchema_1.User.findByIdAndUpdate(user === null || user === void 0 ? void 0 : user._id);
    if ((_a = userDoc === null || userDoc === void 0 ? void 0 : userDoc.avatar) === null || _a === void 0 ? void 0 : _a.url) {
        yield (0, cloudinary_1.deleteImage)(userDoc.avatar.public_alt);
    }
    const response = yield (0, cloudinary_1.uploadSingleImage)(image_url, "AuraFarming/avatar");
    yield userSchema_1.User.findByIdAndUpdate(user === null || user === void 0 ? void 0 : user._id, {
        avatar: {
            url: response.image_url,
            public_alt: response.public_alt,
        },
    });
    res.status(201).json({ message: "Profile picture upload success." });
}));
//@route method - GET | path - api/me
//desc get userInfo
//@access private
exports.GetUserInfo = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { user } = req;
    const userDoc = yield userSchema_1.User.findById(user === null || user === void 0 ? void 0 : user._id).select("-password");
    res.status(200).json(userDoc);
}));
//@route method - POST | path - api/emailUpdate
//desc Update Email
//access Private
exports.emailUpdate = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { user } = req;
    const { email } = req.body;
    const existingUser = yield userSchema_1.User.findOne({
        email,
    });
    if (existingUser) {
        throw new Error("Email is owned by another User.");
    }
    (yield userSchema_1.User.findByIdAndUpdate(user === null || user === void 0 ? void 0 : user._id, {
        email,
    }),
        res.status(200).json({ message: "Email update success." }));
}));
//@route method - POST | path - api/userNameUpdate
//desc Update Username
//access Private
exports.userNameUpdate = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { user } = req;
    const { username } = req.body;
    (yield userSchema_1.User.findByIdAndUpdate(user === null || user === void 0 ? void 0 : user._id, {
        username,
    }),
        res.status(200).json({ message: "Username update success." }));
}));
//@route method - POST | path - api/passwordUpdate
//desc Update new password
//access Private
exports.passwordUpdate = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { user } = req;
    const { oldPassword, newPassword } = req.body;
    const existingUser = yield userSchema_1.User.findById(user === null || user === void 0 ? void 0 : user._id).select("+password");
    if (!existingUser) {
        throw new Error("Something went wrong!");
    }
    const isPasswordMatched = yield bcryptjs_1.default.compare(oldPassword, existingUser.password);
    if (!isPasswordMatched) {
        throw new Error("Old password is wrong.");
    }
    existingUser.password = newPassword;
    yield existingUser.save();
    res.status(200).json({ message: "Password update success." });
}));
//@route method - POST | path - api/forgotPasswordReset
//desc send reset forgot password email
//access Private
exports.passwordForgotReset = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { email } = req.body;
    const existingUser = yield userSchema_1.User.findOne({ email });
    if (!existingUser) {
        throw new Error("Email not found.");
    }
    const token = existingUser.generateResetPasswordToken();
    yield existingUser.save();
    const resetPasswordUrl = `${process.env.CLIENT_URl}/reset-password/${token}`;
    const body = (0, emailTemplate_1.forgetPasswordEmailTemplate)(resetPasswordUrl);
    try {
        yield (0, sendEmail_1.sendEmail)({
            receiver_mail: existingUser.email,
            subject: "Reset Password - Aura Farming",
            body,
        });
    }
    catch (error) {
        existingUser.resetPasswordToken = undefined;
        existingUser.resetPasswordTokenExpire = undefined;
        yield existingUser.save();
    }
    res.status(200).json({ message: "Password reset Email send." });
}));
//@route method - POST | path - api/reset-password/token
//desc reset the forgot password
//access Private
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
        throw new Error("Invalid token. Request email again.");
    }
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordTokenExpire = undefined;
    yield user.save();
    res.status(200).json({ message: "Password Changed." });
}));
//# sourceMappingURL=User.js.map