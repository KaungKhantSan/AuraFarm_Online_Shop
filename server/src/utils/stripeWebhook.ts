import type Stripe from "stripe";

// Stripe supports a comma-separated list so an old and new signing secret can
// overlap while rotating secrets (or when both a Dashboard endpoint and the
// Stripe CLI forward events).
export function parseWebhookSecrets(
  rawValue: string | undefined = process.env.WEBHOOK_SECRET,
): string[] {
  return (rawValue ?? "")
    .split(",")
    .map((value) =>
      value
        .trim()
        .replace(/^(['"])(.*)\1$/, "$2")
        .trim(),
    )
    .filter((value) => value.length > 0);
}

export function describeWebhookSecrets(secrets: string[]): Array<{
  prefix: string;
  length: number;
}> {
  return secrets.map((secret) => ({
    prefix: secret.slice(0, 6),
    length: secret.length,
  }));
}

export function constructStripeEvent(
  stripe: Stripe,
  payload: Buffer | string,
  signature: string,
  secrets: string[],
): Stripe.Event {
  if (secrets.length === 0) {
    throw new Error("No WEBHOOK_SECRET is configured.");
  }

  let lastError: Error | undefined;

  for (const secret of secrets) {
    try {
      return stripe.webhooks.constructEvent(payload, signature, secret);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
    }
  }

  throw lastError ?? new Error("Invalid signature.");
}
