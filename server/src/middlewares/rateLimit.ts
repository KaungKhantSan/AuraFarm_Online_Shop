import { NextFunction, Request, Response } from "express";

interface Options {
  windowMs?: number;
  max?: number;
  keyPrefix?: string;
}

interface Bucket {
  count: number;
  resetAt: number;
}

// Tiny dependency-free, in-memory rate limiter. Good enough to protect the
// auth endpoints from naive brute-force / spam in a single-instance deploy.
// For horizontal scaling, back this with Redis.
const buckets = new Map<string, Bucket>();

export const rateLimit =
  ({ windowMs = 15 * 60 * 1000, max = 100, keyPrefix = "" }: Options = {}) =>
  (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = `${keyPrefix}:${req.ip ?? "unknown"}`;
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt < now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    bucket.count += 1;

    if (bucket.count > max) {
      const retryAfter = Math.ceil((bucket.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(retryAfter));
      return res.status(429).json({
        message: "Too many requests. Please try again in a moment.",
      });
    }

    next();
  };

// Persist nothing forever: occasionally drop expired keys.
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt < now) buckets.delete(key);
  }
}, 10 * 60 * 1000).unref?.();
