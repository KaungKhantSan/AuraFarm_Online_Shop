"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.forgotPasswordSchema = exports.passwordResetEmailSchema = exports.PasswordUpdateSchema = exports.UserNameUpdateSchema = exports.EmailUpdateValidator = exports.ProfilePictureValidator = exports.LoginValidator = exports.UserValidator = void 0;
const express_validator_1 = require("express-validator");
exports.UserValidator = [
    (0, express_validator_1.body)("username")
        .notEmpty()
        .isLength({ min: 5 })
        .withMessage("Username is required."),
    (0, express_validator_1.body)("email").isEmail().withMessage("Email must be email format."),
    (0, express_validator_1.body)("password")
        .notEmpty()
        .isLength({ min: 5 })
        .withMessage("Password is required."),
];
exports.LoginValidator = [
    (0, express_validator_1.body)("email").isEmail().withMessage("Email must be email format."),
    (0, express_validator_1.body)("password")
        .notEmpty()
        .isLength({ min: 5 })
        .withMessage("Password is required."),
];
exports.ProfilePictureValidator = [
    (0, express_validator_1.body)("image_url").notEmpty().withMessage("Image cannot be empty."),
];
exports.EmailUpdateValidator = [
    (0, express_validator_1.body)("email").isEmail().withMessage("Email must be email format."),
];
exports.UserNameUpdateSchema = [
    (0, express_validator_1.body)("username")
        .notEmpty()
        .isLength({ min: 5 })
        .withMessage("Username is required."),
];
exports.PasswordUpdateSchema = [
    (0, express_validator_1.body)("oldPassword")
        .notEmpty()
        .isLength({ min: 5 })
        .withMessage("Old password is require 6 characters."),
    (0, express_validator_1.body)("newPassword")
        .notEmpty()
        .isLength({ min: 5 })
        .withMessage("New password is require 6 characters."),
];
exports.passwordResetEmailSchema = [
    (0, express_validator_1.body)("email").isEmail().withMessage("Email must be email format."),
];
exports.forgotPasswordSchema = [
    (0, express_validator_1.param)("token").notEmpty().withMessage("Token is required."),
    (0, express_validator_1.body)("newPassword")
        .notEmpty()
        .isLength({ min: 5 })
        .withMessage("New password is require 6 characters."),
];
// username, email, password
//# sourceMappingURL=User.js.map