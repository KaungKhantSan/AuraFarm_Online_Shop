import { NextFunction, Request, Response } from "express";
import { validationResult } from "express-validator";

export const validateRequest = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const errors = result.array();
    const firstMessage =
      (errors[0] as { msg?: string } | undefined)?.msg ??
      "Validation failed. Please check your input.";

    // Return here: the response is already sent, calling next() would reach
    // the route handler and produce a "headers already sent" error.
    return res.status(400).json({
      message: firstMessage,
      errors,
    });
  }

  next();
};
