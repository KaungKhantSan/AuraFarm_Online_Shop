import Stripe from "stripe";
import "./env";

if (!process.env.STRIPE_SECRET) {
  throw new Error("STRIPE_SECRET is not configured.");
}

// One shared client so checkout sessions and webhook verification always use
// the same Stripe account and API version.
export const stripe = new Stripe(process.env.STRIPE_SECRET, {
  apiVersion: "2026-11-18.endive",
});
