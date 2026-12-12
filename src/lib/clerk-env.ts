/** Client-safe: publishable key present (enables ClerkProvider UI). */
export function hasClerkPublishableKey(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim());
}

/** Server/middleware: both keys set (full auth enforcement). */
export function isClerkConfigured(): boolean {
  return Boolean(
    hasClerkPublishableKey() && process.env.CLERK_SECRET_KEY?.trim(),
  );
}