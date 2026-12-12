import { createHmac, timingSafeEqual } from "node:crypto";

const ISSUER = "shiftpro-app";
const AUDIENCE = "solver";
const TTL_SECONDS = 300;

function base64UrlEncode(data: string | Buffer): string {
  return Buffer.from(data)
    .toString("base64url")
    .replace(/=/g, "");
}

function base64UrlDecode(data: string): Buffer {
  return Buffer.from(data, "base64url");
}

function signHmac(secret: string, signingInput: string): string {
  return createHmac("sha256", secret).update(signingInput).digest("base64url");
}

export function createSolverServiceJwt(secret: string): string {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const now = Math.floor(Date.now() / 1000);
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: ISSUER,
      aud: AUDIENCE,
      iat: now,
      exp: now + TTL_SECONDS,
    }),
  );
  const signingInput = `${header}.${payload}`;
  const signature = signHmac(secret, signingInput);
  return `${signingInput}.${signature}`;
}

export function verifySolverServiceJwt(
  token: string,
  secret: string,
): { valid: boolean; reason?: string } {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return { valid: false, reason: "malformed" };
  }
  const [header, payload, signature] = parts;
  const expected = signHmac(secret, `${header}.${payload}`);
  try {
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return { valid: false, reason: "signature" };
    }
  } catch {
    return { valid: false, reason: "signature" };
  }

  try {
    const body = JSON.parse(base64UrlDecode(payload).toString("utf8")) as {
      iss?: string;
      aud?: string;
      exp?: number;
    };
    if (body.iss !== ISSUER || body.aud !== AUDIENCE) {
      return { valid: false, reason: "claims" };
    }
    if (!body.exp || body.exp < Math.floor(Date.now() / 1000)) {
      return { valid: false, reason: "expired" };
    }
  } catch {
    return { valid: false, reason: "payload" };
  }

  return { valid: true };
}

export function getSolverServiceSecret(): string | null {
  const secret = process.env.SOLVER_SERVICE_SECRET;
  return secret?.length ? secret : null;
}