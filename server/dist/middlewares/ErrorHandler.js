"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ErrorHandler = (error, req, res, _next) => {
    var _a, _b;
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = error.message || "Something went wrong.";
    // Mongoose: bad ObjectId
    if (error.name === "CastError") {
        statusCode = 404;
        message = "Resource not found.";
    }
    // Mongoose: schema validation failure
    if (error.name === "ValidationError") {
        statusCode = 400;
    }
    // Mongoose: duplicate key (e.g. email already registered)
    if (error.code === 11000) {
        statusCode = 409;
        const field = (_b = Object.keys((_a = error.keyValue) !== null && _a !== void 0 ? _a : {})[0]) !== null && _b !== void 0 ? _b : "value";
        message = `That ${field} is already in use.`;
    }
    // Upload errors (too large, wrong type, too many files) are client errors.
    if (error.name === "MulterError" ||
        error.message === "Only image uploads are allowed.") {
        statusCode = 400;
    }
    res.status(statusCode).json({
        message,
        stack: process.env.NODE_ENV === "production" ? undefined : error.stack,
    });
};
exports.default = ErrorHandler;
//# sourceMappingURL=ErrorHandler.js.map