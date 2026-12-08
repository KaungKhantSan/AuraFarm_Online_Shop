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
const express_1 = __importStar(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const DBconnect_1 = require("./db/DBconnect");
const User_1 = __importDefault(require("./routes/User"));
const Product_1 = __importDefault(require("./routes/Product"));
const Order_1 = __importDefault(require("./routes/Order"));
const ErrorHandler_1 = __importDefault(require("./middlewares/ErrorHandler"));
const stripe_1 = __importDefault(require("stripe"));
const tempCart_1 = __importDefault(require("./models/tempCart"));
const orderSchema_1 = __importDefault(require("./models/orderSchema"));
dotenv_1.default.config({
    path: ".env",
});
const stripe = new stripe_1.default(process.env.STRIPE_SECRET);
const endpointSecret = "whsec_BgjBXijl5OcVn9pu061yat1YXoKmZV93";
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: process.env.CLIENT_URL,
    credentials: true,
}));
app.use((0, cookie_parser_1.default)());
app.post("/stripe/webhook", express_1.default.raw({ type: "application/json" }), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    let event = req.body;
    // Get the signature sent by Stripe
    const signature = req.headers["stripe-signature"];
    if (!signature) {
        throw new Error("No siganature found.");
    }
    try {
        // Verify the signature and parse the thin event notification
        event = stripe.webhooks.constructEvent(req.body, signature, endpointSecret);
    }
    catch (err) {
        console.log(`Webhook signature verification failed.`, err.message);
        return res.sendStatus(400);
    }
    try {
        switch (event.type) {
            case "checkout.session.completed": {
                try {
                    const session = event.data.object;
                    console.log(event.data, session);
                    const userId = session.metadata.customerId;
                    const email = session.metadata.customer;
                    const bill = Number(session.metadata.bill);
                    const tempCartId = session.metadata.tempCartId;
                    if (!userId || !email || !bill || !tempCartId) {
                        throw new Error("Missing some metadata");
                    }
                    const tempCart = yield tempCart_1.default.findById(tempCartId);
                    if (!tempCart) {
                        throw new Error(`Temporary cart not found: ${tempCartId}`);
                    }
                    yield orderSchema_1.default.create({
                        userId,
                        customer: email,
                        bill: bill,
                        paymentIntentId: session.payment_intent,
                        stripeSessionId: session.id,
                        items: tempCart === null || tempCart === void 0 ? void 0 : tempCart.items,
                        status: "paid",
                    });
                    yield tempCart_1.default.findByIdAndDelete(tempCartId);
                }
                catch (err) {
                    console.log(err);
                }
                break;
            }
            default:
                // Unexpected event type
                console.log(`Unhandled event type ${event.type}.`);
        }
    }
    catch (err) {
        console.log(`Webhook handler failed.`, err.message);
        return res.sendStatus(500);
    }
    // Return a 200 response to acknowledge receipt of the event
    res.sendStatus(200);
}));
app.use((0, express_1.json)());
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