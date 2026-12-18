import { NextFunction, Request, Response } from "express";
import aysncHandler from "../utils/asyncHandler";
import jwt, { JwtPayload } from "jsonwebtoken";
import { Types } from "mongoose";
import { User } from "../models/userSchema";

interface UserPayload {
  name: string;
  email: string;
  _id: string | Types.ObjectId;
  role: "customer" | "admin";
}

export interface AuthRequest extends Request {
  user?: UserPayload;
}

export const protect = aysncHandler(
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const token = req.cookies?.token;

    if (!token) {
      res.status(401);
      throw new Error("Not authorized. Please log in.");
    }

    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET!,
      ) as JwtPayload;

      if (!decoded?.userId) {
        res.status(401);
        throw new Error("Not authorized. Invalid token.");
      }

      const user = (await User.findById(decoded.userId).select(
        "-password",
      )) as UserPayload | null;

      if (!user) {
        res.status(401);
        throw new Error("Not authorized. Account no longer exists.");
      }

      req.user = user;
      next();
    } catch (error) {
      res.status(401);
      throw new Error("Not authorized. Invalid token.");
    }
  },
);

export const isAdmin = aysncHandler(
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== "admin") {
      res.status(403);
      throw new Error("Access denied. Admin only.");
    }
    next();
  },
);
