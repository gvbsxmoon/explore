import { randomUUID, createHash } from "crypto";

const COOKIE_NAME = "author_token";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

export function generateAuthorToken(): string {
  return randomUUID();
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function getAuthorCookieOptions(): string {
  const parts = [
    `${COOKIE_NAME}={{TOKEN}}`,
    `HttpOnly`,
    `Secure`,
    `SameSite=Strict`,
    `Path=/api`,
    `Max-Age=${COOKIE_MAX_AGE}`,
  ];
  return parts.join("; ");
}

export function readAuthorToken(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE_NAME}=`));
  return match ? match.split("=")[1] : null;
}

export { COOKIE_NAME };
