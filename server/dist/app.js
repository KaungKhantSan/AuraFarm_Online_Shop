"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("./config/env");
const express_1 = __importStar(require("express"));
const cors_1 = __importDefault(require("cors"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const DBconnect_1 = require("./db/DBconnect");
const User_1 = __importDefault(require("./routes/User"));
const Product_1 = __importDefault(require("./routes/Product"));
const Order_1 = __importDefault(require("./routes/Order"));
const ErrorHandler_1 = __importDefault(require("./middlewares/ErrorHandler"));
const tempCart_1 = __importDefault(require("./models/tempCart"));
const orderSchema_1 = __importDefault(require("./models/orderSchema"));
const productSchema_1 = require("./models/productSchema");
const stripe_1 = require("./config/stripe");
const stripeWebhook_1 = require("./utils/stripeWebhook");
// A comma-separated list allows old and new signing secrets to overlap while
// rotating. Local `stripe listen` events are signed with the secret printed by
// the CLI; Dashboard endpoints use the endpoint's own signing secret.
const webhookSecrets = (0, stripeWebhook_1.parseWebhookSecrets)();
if (webhookSecrets.length === 0) {
    throw new Error("WEBHOOK_SECRET is not configured.");
}
const app = (0, express_1.default)();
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
app.use((0, cors_1.default)({
    origin: process.env.CLIENT_URL,
    credentials: true,
}));
app.use((0, cookie_parser_1.default)());
app.post("/stripe/webhook", express_1.default.raw({ type: "application/json" }), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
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
        console.error("Stripe webhook rejected: raw request body was not captured.", {
            contentType: req.headers["content-type"],
            bodyType: rawBody === undefined ? "undefined" : typeof rawBody,
            hint: "The /stripe/webhook route must receive the raw body before express.json().",
        });
        return res.status(400).json({ message: "Invalid request body." });
    }
    let event;
    try {
        event = (0, stripeWebhook_1.constructStripeEvent)(stripe_1.stripe, rawBody, signature, webhookSecrets);
    }
    catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        console.error("Webhook signature verification failed.", {
            reason,
            contentType: req.headers["content-type"],
            bodyBytes: rawBody.length,
            configuredSecrets: (0, stripeWebhook_1.describeWebhookSecrets)(webhookSecrets),
            hint: "WEBHOOK_SECRET must match the sender: use the secret printed by `stripe listen` for local forwarding, or the Dashboard endpoint's signing secret. Multiple secrets can be comma-separated. Restart the server after changing .env.",
        });
        return res.status(400).json({ message: "Invalid signature." });
    }
    if (event.type !== "checkout.session.completed") {
        // Acknowledge event types we do not handle.
        return res.sendStatus(200);
    }
    try {
        const session = event.data.object;
        // Only record fully paid sessions.
        if (session.payment_status !== "paid") {
            return res.sendStatus(200);
        }
        const metadata = (_a = session.metadata) !== null && _a !== void 0 ? _a : {};
        const userId = metadata.customerId;
        const email = metadata.customer;
        const tempCartId = metadata.tempCartId;
        if (!userId || !email || !tempCartId) {
            throw new Error("Checkout session is missing required metadata.");
        }
        // Stripe retries webhooks; make creating the order idempotent.
        const existing = yield orderSchema_1.default.findOne({ stripeSessionId: session.id });
        if (existing) {
            return res.sendStatus(200);
        }
        const tempCart = yield tempCart_1.default.findById(tempCartId);
        if (!tempCart) {
            throw new Error(`Temporary cart not found: ${tempCartId}`);
        }
        // Prices are recomputed when the cart is created, so the stored total is
        // the source of truth rather than client-supplied metadata.
        const bill = tempCart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const paymentIntentId = typeof session.payment_intent === "string"
            ? session.payment_intent
            : (_b = session.payment_intent) === null || _b === void 0 ? void 0 : _b.id;
        yield orderSchema_1.default.create(Object.assign(Object.assign({ userId, customer: email, bill }, (paymentIntentId ? { paymentIntentId } : {})), { stripeSessionId: session.id, items: tempCart.items, status: "paid" }));
        // Take the sold units out of stock. Guard the update so stock can never
        // go negative if two checkouts race each other.
        const stockResult = yield productSchema_1.Product.bulkWrite(tempCart.items.map((item) => ({
            updateOne: {
                filter: {
                    _id: item.productId,
                    instock_count: { $gte: item.quantity },
                },
                update: { $inc: { instock_count: -item.quantity } },
            },
        })));
        if (stockResult.modifiedCount < tempCart.items.length) {
            // A concurrent checkout took the last units between session creation
            // and payment. Surface it so the order can be reconciled manually.
            console.warn(`Order ${session.id} was paid but some items could not be taken out of stock.`);
        }
        yield tempCart_1.default.findByIdAndDelete(tempCartId);
        return res.sendStatus(200);
    }
    catch (err) {
        console.error("Webhook handler failed.", {
            eventId: event.id,
            eventType: event.type,
            reason: (_c = err === null || err === void 0 ? void 0 : err.message) !== null && _c !== void 0 ? _c : String(err),
        });
        // Returning 500 lets Stripe retry the event.
        return res.status(500).json({ message: "Webhook handler failed." });
    }
}));
app.use((0, express_1.json)({ limit: "6mb" }));
//routes
app.use("/api", User_1.default);
app.use("/api", Product_1.default);
app.use("/api", Order_1.default);
app.use(ErrorHandler_1.default);
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    //DB connection
    (0, DBconnect_1.DBconnect)();
    console.log("Server is ruuning on", PORT);
});
// stripe listen --forward-thin-to localhost:4000/stripe/webhook --thin-events "*"
// stripe trigger checkout.session.completed
//# sourceMappingURL=app.js.map