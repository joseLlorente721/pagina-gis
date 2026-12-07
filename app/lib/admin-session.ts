import { createHmac, scryptSync, timingSafeEqual } from "crypto";

const COOKIE = "gis_admin";

export function adminCookieName() {
  return COOKIE;
}

function secret() {
  return process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || "";
}

export function passwordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected || !input) return false;
  const left = scryptSync(input, "gis-admin", 32);
  const right = scryptSync(expected, "gis-admin", 32);
  return timingSafeEqual(left, right);
}

export function sessionToken() {
  const expires = Date.now() + 1000 * 60 * 60 * 24 * 14;
  const payload = String(expires);
  const mac = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${mac}`;
}

export function sessionValid(token: string | undefined) {
  const key = secret();
  if (!token || !key) return false;
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return false;
  const expected = createHmac("sha256", key).update(payload).digest("base64url");
  const left = Buffer.from(mac);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return false;
  return Number(payload) > Date.now();
}
