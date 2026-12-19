"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.stripe = void 0;
const stripe_1 = __importDefault(require("stripe"));
require("./env");
if (!process.env.STRIPE_SECRET) {
    throw new Error("STRIPE_SECRET is not configured.");
}
// One shared client so checkout sessions and webhook verification always use
// the same Stripe account and API version.
exports.stripe = new stripe_1.default(process.env.STRIPE_SECRET, {
    apiVersion: "2026-11-18.endive",
});
//# sourceMappingURL=stripe.js.map