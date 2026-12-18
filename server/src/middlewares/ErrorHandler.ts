import { NextFunction, Request, Response } from "express";

interface HttpError extends Error {
  statusCode?: number;
  code?: number;
  keyValue?: Record<string, unknown>;
}

const ErrorHandler = (
  error: HttpError,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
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
    const field = Object.keys(error.keyValue ?? {})[0] ?? "value";
    message = `That ${field} is already in use.`;
  }

  // Upload errors (too large, wrong type, too many files) are client errors.
  if (
    error.name === "MulterError" ||
    error.message === "Only image uploads are allowed."
  ) {
    statusCode = 400;
  }

  res.status(statusCode).json({
    message,
    stack: process.env.NODE_ENV === "production" ? undefined : error.stack,
  });
};

export default ErrorHandler;
