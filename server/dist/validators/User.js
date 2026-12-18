"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.forgotPasswordSchema = exports.passwordResetEmailSchema = exports.PasswordUpdateSchema = exports.UserNameUpdateSchema = exports.EmailUpdateValidator = exports.ProfilePictureValidator = exports.LoginValidator = exports.UserValidator = void 0;
const express_validator_1 = require("express-validator");
const emailRule = (0, express_validator_1.body)("email")
    .isEmail()
    .withMessage("Enter a valid email address.");
// New passwords are longer; existing accounts created before this rule still
// only need a non-empty password to log in.
const newPasswordRule = (field) => (0, express_validator_1.body)(field)
    .isString()
    .withMessage("Password must be text.")
    .isLength({ min: 8, max: 72 })
    .withMessage("Password must be between 8 and 72 characters.");
exports.UserValidator = [
    (0, express_validator_1.body)("username")
        .trim()
        .isLength({ min: 5, max: 15 })
        .withMessage("Username must be between 5 and 15 characters."),
    emailRule,
    newPasswordRule("password"),
];
exports.LoginValidator = [
    emailRule,
    (0, express_validator_1.body)("password").notEmpty().withMessage("Password is required."),
];
exports.ProfilePictureValidator = [
    (0, express_validator_1.body)("image_url")
        .isString()
        .withMessage("Image must be a string.")
        .matches(/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i)
        .withMessage("Image must be a base64-encoded image."),
];
exports.EmailUpdateValidator = [emailRule];
exports.UserNameUpdateSchema = [
    (0, express_validator_1.body)("username")
        .trim()
        .isLength({ min: 5, max: 15 })
        .withMessage("Username must be between 5 and 15 characters."),
];
exports.PasswordUpdateSchema = [
    (0, express_validator_1.body)("oldPassword").notEmpty().withMessage("Enter your current password."),
    newPasswordRule("newPassword"),
];
exports.passwordResetEmailSchema = [emailRule];
exports.forgotPasswordSchema = [
    (0, express_validator_1.param)("token").notEmpty().withMessage("Reset token is required."),
    newPasswordRule("newPassword"),
];
//# sourceMappingURL=User.js.map