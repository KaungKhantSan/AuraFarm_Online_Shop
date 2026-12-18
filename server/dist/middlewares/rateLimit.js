"use strict";
var _a, _b;
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimit = void 0;
// Tiny dependency-free, in-memory rate limiter. Good enough to protect the
// auth endpoints from naive brute-force / spam in a single-instance deploy.
// For horizontal scaling, back this with Redis.
const buckets = new Map();
const rateLimit = ({ windowMs = 15 * 60 * 1000, max = 100, keyPrefix = "" } = {}) => (req, res, next) => {
    var _a;
    const now = Date.now();
    const key = `${keyPrefix}:${(_a = req.ip) !== null && _a !== void 0 ? _a : "unknown"}`;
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
exports.rateLimit = rateLimit;
// Persist nothing forever: occasionally drop expired keys.
(_b = (_a = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
        if (bucket.resetAt < now)
            buckets.delete(key);
    }
}, 10 * 60 * 1000)).unref) === null || _b === void 0 ? void 0 : _b.call(_a);
//# sourceMappingURL=rateLimit.js.map