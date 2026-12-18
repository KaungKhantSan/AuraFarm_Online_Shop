import "./config/env";
import express, { json } from "express";
import cors from "cors";
import cooki_parser from "cookie-parser";
import { DBconnect } from "./db/DBconnect";
import UserRoute from "./routes/User";
import ProductRoute from "./routes/Product";
import OrderRoute from "./routes/Order";
import ErrorHandler from "./middlewares/ErrorHandler";
import type Stripe from "stripe";
import TempCart from "./models/tempCart";
import Order from "./models/orderSchema";
import { Product } from "./models/productSchema";
import { stripe } from "./config/stripe";
import {
  constructStripeEvent,
  describeWebhookSecrets,
  parseWebhookSecrets,
} from "./utils/stripeWebhook";

// A comma-separated list allows old and new signing secrets to overlap while
// rotating. Local `stripe listen` events are signed with the secret printed by
// the CLI; Dashboard endpoints use the endpoint's own signing secret.
const webhookSecrets = parseWebhookSecrets();

if (webhookSecrets.length === 0) {
  throw new Error("WEBHOOK_SECRET is not configured.");
}

const app = express();

// Do not advertise the framework and add a couple of low-cost hardening
// headers (a full CSP belongs at the static host / CDN level).
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  next();
});

// Respect the forwarded client IP so the rate limiter keys per real user when
// deployed behind a proxy / load balancer.
app.set("trust proxy", 1);

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(cooki_parser());

app.post(
  "/stripe/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const signature = req.headers["stripe-signature"];
    const rawBody = req.body;

    if (typeof signature !== "string" || signature.length === 0) {
      console.warn("Stripe webhook rejected: missing signature header.", {
        contentType: req.headers["content-type"],
        bodyType: Buffer.isBuffer(rawBody) ? "buffer" : typeof rawBody,
      });
      return res.status(400).json({ message: "Missing Stripe signature." });
    }

    if (!Buffer.isBuffer(rawBody) && typeof rawBody !== "string") {
      console.error(
        "Stripe webhook rejected: raw request body was not captured.",
        {
          contentType: req.headers["content-type"],
          bodyType: rawBody === undefined ? "undefined" : typeof rawBody,
          hint: "The /stripe/webhook route must receive the raw body before express.json().",
        },
      );
      return res.status(400).json({ message: "Invalid request body." });
    }

    let event: Stripe.Event;
    try {
      event = constructStripeEvent(stripe, rawBody, signature, webhookSecrets);
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      console.error("Webhook signature verification failed.", {
        reason,
        contentType: req.headers["content-type"],
        bodyBytes: rawBody.length,
        configuredSecrets: describeWebhookSecrets(webhookSecrets),
        hint: "WEBHOOK_SECRET must match the sender: use the secret printed by `stripe listen` for local forwarding, or the Dashboard endpoint's signing secret. Multiple secrets can be comma-separated. Restart the server after changing .env.",
      });
      return res.status(400).json({ message: "Invalid signature." });
    }

    if (event.type !== "checkout.session.completed") {
      // Acknowledge event types we do not handle.
      return res.sendStatus(200);
    }

    try {
      const session = event.data.object as Stripe.Checkout.Session;

      // Only record fully paid sessions.
      if (session.payment_status !== "paid") {
        return res.sendStatus(200);
      }

      const metadata = session.metadata ?? {};
      const userId = metadata.customerId;
      const email = metadata.customer;
      const tempCartId = metadata.tempCartId;

      if (!userId || !email || !tempCartId) {
        throw new Error("Checkout session is missing required metadata.");
      }

      // Stripe retries webhooks; make creating the order idempotent.
      const existing = await Order.findOne({ stripeSessionId: session.id });
      if (existing) {
        return res.sendStatus(200);
      }

      const tempCart = await TempCart.findById(tempCartId);
      if (!tempCart) {
        throw new Error(`Temporary cart not found: ${tempCartId}`);
      }

      // Prices are recomputed when the cart is created, so the stored total is
      // the source of truth rather than client-supplied metadata.
      const bill = tempCart.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );

      const paymentIntentId =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id;

      await Order.create({
        userId,
        customer: email,
        bill,
        ...(paymentIntentId ? { paymentIntentId } : {}),
        stripeSessionId: session.id,
        items: tempCart.items,
        status: "paid",
      });

      // Take the sold units out of stock. Guard the update so stock can never
      // go negative if two checkouts race each other.
      const stockResult = await Product.bulkWrite(
        tempCart.items.map((item) => ({
          updateOne: {
            filter: {
              _id: item.productId,
              instock_count: { $gte: item.quantity },
            },
            update: { $inc: { instock_count: -item.quantity } },
          },
        })),
      );

      if (stockResult.modifiedCount < tempCart.items.length) {
        // A concurrent checkout took the last units between session creation
        // and payment. Surface it so the order can be reconciled manually.
        console.warn(
          `Order ${session.id} was paid but some items could not be taken out of stock.`,
        );
      }

      await TempCart.findByIdAndDelete(tempCartId);
      return res.sendStatus(200);
    } catch (err: any) {
      console.error("Webhook handler failed.", {
        eventId: event.id,
        eventType: event.type,
        reason: err?.message ?? String(err),
      });
      // Returning 500 lets Stripe retry the event.
      return res.status(500).json({ message: "Webhook handler failed." });
    }
  },
);

app.use(json({ limit: "6mb" }));

//routes
app.use("/api", UserRoute);
app.use("/api", ProductRoute);
app.use("/api", OrderRoute);

app.use(ErrorHandler);

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  //DB connection
  DBconnect();
  console.log("Server is ruuning on", PORT);
});

// stripe listen --forward-thin-to localhost:4000/stripe/webhook --thin-events "*"

// stripe trigger checkout.session.completed
