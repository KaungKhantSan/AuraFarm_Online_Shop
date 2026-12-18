import { NextFunction, Request, Response } from "express";
export declare const RegisterUser: (req: Request, res: Response, next: NextFunction) => void;
export declare const LoginUser: (req: Request, res: Response, next: NextFunction) => void;
export declare const LogoutUser: (req: Request, res: Response, next: NextFunction) => void;
export declare const UploadAvatar: (req: Request, res: Response, next: NextFunction) => void;
export declare const GetUserInfo: (req: Request, res: Response, next: NextFunction) => void;
export declare const emailUpdate: (req: Request, res: Response, next: NextFunction) => void;
export declare const userNameUpdate: (req: Request, res: Response, next: NextFunction) => void;
export declare const passwordUpdate: (req: Request, res: Response, next: NextFunction) => void;
export declare const getAllUsers: (req: Request, res: Response, next: NextFunction) => void;
export declare const passwordForgotReset: (req: Request, res: Response, next: NextFunction) => void;
export declare const resetForgotPassword: (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=User.d.ts.map