import { body, param } from "express-validator";

const emailRule = body("email")
  .isEmail()
  .withMessage("Enter a valid email address.");

// New passwords are longer; existing accounts created before this rule still
// only need a non-empty password to log in.
const newPasswordRule = (field: string) =>
  body(field)
    .isString()
    .withMessage("Password must be text.")
    .isLength({ min: 8, max: 72 })
    .withMessage("Password must be between 8 and 72 characters.");

export const UserValidator = [
  body("username")
    .trim()
    .isLength({ min: 5, max: 15 })
    .withMessage("Username must be between 5 and 15 characters."),
  emailRule,
  newPasswordRule("password"),
];

export const LoginValidator = [
  emailRule,
  body("password").notEmpty().withMessage("Password is required."),
];

export const ProfilePictureValidator = [
  body("image_url")
    .isString()
    .withMessage("Image must be a string.")
    .matches(/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i)
    .withMessage("Image must be a base64-encoded image."),
];

export const EmailUpdateValidator = [emailRule];

export const UserNameUpdateSchema = [
  body("username")
    .trim()
    .isLength({ min: 5, max: 15 })
    .withMessage("Username must be between 5 and 15 characters."),
];

export const PasswordUpdateSchema = [
  body("oldPassword").notEmpty().withMessage("Enter your current password."),
  newPasswordRule("newPassword"),
];

export const passwordResetEmailSchema = [emailRule];

export const forgotPasswordSchema = [
  param("token").notEmpty().withMessage("Reset token is required."),
  newPasswordRule("newPassword"),
];
