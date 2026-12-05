import { describe, expect, it } from "vitest";
import { generateOtp, hashOtp, verifyOtp } from "./otp";

describe("OTP utilities", () => {
  it("generates eight-digit numeric codes", () => {
    process.env.OTP_PEPPER = "test-pepper";
    for (let i = 0; i < 100; i++) {
      expect(generateOtp()).toMatch(/^\d{8}$/);
    }
  });

  it("verifies only the matching HMAC hash", () => {
    process.env.OTP_PEPPER = "test-pepper";
    const otp = generateOtp();
    const hash = hashOtp(otp);
    expect(verifyOtp(otp, hash)).toBe(true);
    expect(verifyOtp("00000000", hash)).toBe(false);
  });
});
