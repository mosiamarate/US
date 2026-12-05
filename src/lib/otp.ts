import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export function generateOtp(): string {
  return String(randomInt(0, 100_000_000)).padStart(8, "0");
}

export function hashOtp(otp: string): string {
  const pepper = process.env.OTP_PEPPER;
  if (!pepper) throw new Error("OTP_PEPPER is not configured");
  return createHmac("sha256", pepper).update(otp).digest("hex");
}

export function verifyOtp(otp: string, storedHash: string): boolean {
  const actual = Buffer.from(hashOtp(otp), "hex");
  const expected = Buffer.from(storedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
