import { NextFunction, Request, Response } from "express";
import { validationResult } from "express-validator";

export const validateUser = (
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

    // The response is already sent; returning prevents `next()` from running
    // the controller and triggering "headers already sent".
    return res.status(400).json({
      message: firstMessage,
      errors,
    });
  }

  next();
};
