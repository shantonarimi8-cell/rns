import { createHmac, timingSafeEqual } from "crypto";

export const SESSION_COOKIE = "rns_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 দিন (সেকেন্ডে)

function getSecret() {
  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    throw new Error("SESSION_SECRET is missing in .env");
  }

  return secret;
}

function sign(value: string) {
  return createHmac("sha256", getSecret()).update(value).digest("hex");
}

// userId থেকে token বানায়: "12.1760000000.abcdef..."
export function createSessionToken(userId: number) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE;
  const payload = `${userId}.${expires}`;

  return `${payload}.${sign(payload)}`;
}

// token ঠিক থাকলে userId ফেরত দেয়, নইলে null
export function verifySessionToken(token: string | undefined) {
  if (!token) return null;

  const parts = token.split(".");

  if (parts.length !== 3) return null;

  const [userIdText, expiresText, signature] = parts;
  const payload = `${userIdText}.${expiresText}`;

  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);

  if (expected.length !== actual.length) return null;
  if (!timingSafeEqual(expected, actual)) return null;

  const expires = Number(expiresText);

  if (!Number.isFinite(expires) || expires < Math.floor(Date.now() / 1000)) {
    return null;
  }

  const userId = Number(userIdText);

  return Number.isInteger(userId) ? userId : null;
}