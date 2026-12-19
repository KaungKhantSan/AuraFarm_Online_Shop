"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseWebhookSecrets = parseWebhookSecrets;
exports.describeWebhookSecrets = describeWebhookSecrets;
exports.constructStripeEvent = constructStripeEvent;
// Stripe supports a comma-separated list so an old and new signing secret can
// overlap while rotating secrets (or when both a Dashboard endpoint and the
// Stripe CLI forward events).
function parseWebhookSecrets(rawValue = process.env.WEBHOOK_SECRET) {
    return (rawValue !== null && rawValue !== void 0 ? rawValue : "")
        .split(",")
        .map((value) => value
        .trim()
        .replace(/^(['"])(.*)\1$/, "$2")
        .trim())
        .filter((value) => value.length > 0);
}
function describeWebhookSecrets(secrets) {
    return secrets.map((secret) => ({
        prefix: secret.slice(0, 6),
        length: secret.length,
    }));
}
function constructStripeEvent(stripe, payload, signature, secrets) {
    if (secrets.length === 0) {
        throw new Error("No WEBHOOK_SECRET is configured.");
    }
    let lastError;
    for (const secret of secrets) {
        try {
            return stripe.webhooks.constructEvent(payload, signature, secret);
        }
        catch (error) {
            lastError = error instanceof Error ? error : new Error(String(error));
        }
    }
    throw lastError !== null && lastError !== void 0 ? lastError : new Error("Invalid signature.");
}
//# sourceMappingURL=stripeWebhook.js.map