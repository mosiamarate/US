import { describe, expect, it } from "vitest";
import { invitationSchema, unlockSchema } from "./validation";

describe("response validation", () => {
  it("requires all response fields", () => {
    expect(invitationSchema.safeParse({
      recipientName: "Lerato",
      connectionPreferences: [],
      distancePreferences: [],
      selectedAnswer: "",
      personalMessage: "",
    }).success).toBe(false);
  });

  it("accepts a valid personal response", () => {
    expect(invitationSchema.safeParse({
      recipientName: "Lerato",
      connectionPreferences: ["Our conversations"],
      distancePreferences: ["Video calls"],
      selectedAnswer: "I'd love to give us a real chance. ❤️",
      personalMessage: "I would like us to communicate openly.",
    }).success).toBe(true);
  });

  it("rejects an invalid OTP format", () => {
    expect(unlockSchema.safeParse({ otp: "123" }).success).toBe(false);
    expect(unlockSchema.safeParse({ otp: "12345678" }).success).toBe(true);
  });
});
