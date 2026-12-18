import { NextFunction, Request, Response } from "express";
interface HttpError extends Error {
    statusCode?: number;
    code?: number;
    keyValue?: Record<string, unknown>;
}
declare const ErrorHandler: (error: HttpError, req: Request, res: Response, _next: NextFunction) => void;
export default ErrorHandler;
//# sourceMappingURL=ErrorHandler.d.ts.map