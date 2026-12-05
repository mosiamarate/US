import { z } from "zod";

export const invitationSchema = z.object({
  recipientName: z.string().trim().min(1).max(40),
  connectionPreferences: z.array(z.string().trim().min(1).max(100)).min(1).max(10),
  connectionOther: z.string().trim().max(300).optional(),
  distancePreferences: z.array(z.string().trim().min(1).max(100)).min(1).max(10),
  distanceOther: z.string().trim().max(300).optional(),
  selectedAnswer: z.string().trim().min(1).max(300),
  personalMessage: z.string().trim().min(1).max(1500),
});

export const unlockSchema = z.object({
  otp: z.string().regex(/^\d{8}$/),
});
