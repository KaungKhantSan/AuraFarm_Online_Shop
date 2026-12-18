import { NextFunction, Request, Response } from "express";
interface Options {
    windowMs?: number;
    max?: number;
    keyPrefix?: string;
}
export declare const rateLimit: ({ windowMs, max, keyPrefix }?: Options) => (req: Request, res: Response, next: NextFunction) => void | Response<any, Record<string, any>>;
export {};
//# sourceMappingURL=rateLimit.d.ts.map