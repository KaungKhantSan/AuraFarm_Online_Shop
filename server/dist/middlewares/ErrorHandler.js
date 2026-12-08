"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ErrorHandler = (error, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode).json({
        message: error.message,
        stack: process.env.NODE_ENV === "production" ? null : error.stack,
    });
};
exports.default = ErrorHandler;
//# sourceMappingURL=ErrorHandler.js.map