import type Stripe from "stripe";
export declare function parseWebhookSecrets(rawValue?: string | undefined): string[];
export declare function describeWebhookSecrets(secrets: string[]): Array<{
    prefix: string;
    length: number;
}>;
export declare function constructStripeEvent(stripe: Stripe, payload: Buffer | string, signature: string, secrets: string[]): Stripe.Event;
//# sourceMappingURL=stripeWebhook.d.ts.map