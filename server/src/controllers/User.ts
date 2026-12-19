import { NextFunction, Request, Response } from "express";
import aysncHandler from "../utils/asyncHandler";
import { User } from "../models/userSchema";
import generateToken from "../utils/generateToken";
import { AuthRequest } from "../middlewares/authMiddleware";
import { deleteImage, uploadSingleImage } from "../utils/cloudinary";
import bcrypt from "bcryptjs";
import { sendEmail } from "../utils/sendEmail";
import { forgetPasswordEmailTemplate } from "../utils/emailTemplate";
import crypto from "crypto";

//@route method - POST | path - api/register
//@desc Create New User
//@access Public
export const RegisterUser = aysncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({
      email: String(email).toLowerCase().trim(),
    });

    if (existingUser) {
      res.status(409);
      throw new Error("An account with this email already exists.");
    }

    const new_User = await User.create({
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
  },
);

//@route method - POST | path - api/login
//@desc Login User
//@access Public

export const LoginUser = aysncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const existingUser = await User.findOne({
    email: String(email).toLowerCase().trim(),
  });

  if (existingUser && (await existingUser.MatchPassword(password))) {
    generateToken(res, existingUser._id);

    res.status(200).json({
      _id: existingUser._id,
    });
  } else {
    res.status(401);
    throw new Error("Email or password is incorrect.");
  }
});

//@route method - POST | path - api/logout
//@desc Logout User
//@access Public

export const LogoutUser = aysncHandler(async (_req: Request, res: Response) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  });

  res.status(200).json({ message: "You have been logged out." });
});

//@route method - POST | path - api/upload
//desc upload profile picture
//@access private

export const UploadAvatar = aysncHandler(
  async (req: AuthRequest, res: Response) => {
    const { user } = req;
    const { image_url } = req.body;

    const userDoc = await User.findById(user?._id);

    if (!userDoc) {
      res.status(404);
      throw new Error("User not found.");
    }

    const currentAvatar = userDoc.avatar?.[0];

    if (currentAvatar?.public_alt) {
      await deleteImage(currentAvatar.public_alt);
    }

    const response = await uploadSingleImage(image_url, "AuraFarming/avatar");

    userDoc.avatar = [
      {
        url: response.image_url,
        public_alt: response.public_alt,
      },
    ];
    await userDoc.save();

    res.status(201).json({ message: "Profile picture updated." });
  },
);

//@route method - GET | path - api/me
//desc get userInfo
//@access private

export const GetUserInfo = aysncHandler(
  async (req: AuthRequest, res: Response) => {
    const { user } = req;

    const userDoc = await User.findById(user?._id).select(
      "-password -resetPasswordToken -resetPasswordTokenExpire",
    );

    if (!userDoc) {
      res.status(404);
      throw new Error("User not found.");
    }

    res.status(200).json(userDoc);
  },
);

//@route method - POST | path - api/emailUpdate
//desc Update Email
//access Private

export const emailUpdate = aysncHandler(
  async (req: AuthRequest, res: Response) => {
    const { user } = req;
    const { email } = req.body;

    const normalizedEmail = String(email).toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser && String(existingUser._id) !== String(user?._id)) {
      res.status(409);
      throw new Error("That email is already used by another account.");
    }

    await User.findByIdAndUpdate(user?._id, { email: normalizedEmail });

    res.status(200).json({ message: "Email updated." });
  },
);

//@route method - POST | path - api/userNameUpdate
//desc Update Username
//access Private

export const userNameUpdate = aysncHandler(
  async (req: AuthRequest, res: Response) => {
    const { user } = req;
    const { username } = req.body;

    await User.findByIdAndUpdate(user?._id, { username });

    res.status(200).json({ message: "Username updated." });
  },
);

//@route method - POST | path - api/passwordUpdate
//desc Update new password
//access Private

export const passwordUpdate = aysncHandler(
  async (req: AuthRequest, res: Response) => {
    const { user } = req;
    const { oldPassword, newPassword } = req.body;

    const existingUser = await User.findById(user?._id).select("+password");

    if (!existingUser) {
      res.status(404);
      throw new Error("User not found.");
    }

    const isPasswordMatched = await bcrypt.compare(
      oldPassword,
      existingUser.password,
    );

    if (!isPasswordMatched) {
      res.status(400);
      throw new Error("Your current password is incorrect.");
    }

    existingUser.password = newPassword;
    await existingUser.save();
    res.status(200).json({ message: "Password updated." });
  },
);

export const getAllUsers = aysncHandler(
  async (_req: Request, res: Response) => {
    const users = await User.find()
      .select("-password -resetPasswordToken -resetPasswordTokenExpire")
      .sort({ createdAt: -1 });
    res.status(200).json(users);
  },
);

//@route method - POST | path - api/forgotPasswordReset
//desc send reset forgot password email
//@access Public

export const passwordForgotReset = aysncHandler(
  async (req: Request, res: Response) => {
    const { email } = req.body;
    const existingUser = await User.findOne({
      email: String(email).toLowerCase().trim(),
    });

    // Respond the same way whether or not the account exists, so this endpoint
    // cannot be used to discover which emails are registered.
    const genericMessage =
      "If an account exists for that email, a reset link is on its way.";

    if (existingUser) {
      const token = existingUser.generateResetPasswordToken();
      await existingUser.save();

      const resetPasswordUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
      const body = forgetPasswordEmailTemplate(resetPasswordUrl);

      try {
        await sendEmail({
          receiver_mail: existingUser.email!,
          subject: "Reset your password — Aura Farming",
          body,
        });
      } catch (error) {
        existingUser.resetPasswordToken = undefined;
        existingUser.resetPasswordTokenExpire = undefined;
        await existingUser.save();
        res.status(500);
        throw new Error("Could not send the reset email. Try again later.");
      }
    }

    res.status(200).json({ message: genericMessage });
  },
);

//@route method - POST | path - api/reset-password/token
//desc reset the forgot password
//access Public

export const resetForgotPassword = aysncHandler(
  async (req: AuthRequest, res: Response) => {
    const { token } = req.params;
    const { newPassword } = req.body;

    const hashedToken = crypto
      .createHash("sha256")
      .update(token as string)
      .digest("hex");
    const user = await User.findOne({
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

    await user.save();

    res.status(200).json({ message: "Password changed. You can now log in." });
  },
);
