import { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import { User } from "../models/userSchema";
interface User {
    name: string;
    email: string;
    _id: string | Types.ObjectId;
    role: "customer" | "admin";
}
export interface AuthRequest extends Request {
    user?: User;
}
export declare const protect: (req: Request, res: Response, next: NextFunction) => void;
export declare const isAdmin: (req: Request, res: Response, next: NextFunction) => void;
export {};
//# sourceMappingURL=authMiddleware.d.ts.map