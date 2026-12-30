import { z } from "zod";

export const emailSignInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .max(254)
    .email("Enter a valid email address."),
});

export const emailOtpSchema = emailSignInSchema.extend({
  token: z
    .string()
    .trim()
    .transform((value) => value.replace(/\s|-/g, ""))
    .pipe(
      z.string().regex(/^\d{6}$/, "Enter the six-digit code from your email."),
    ),
});

export const profileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "Enter a display name.")
    .max(80, "Use 80 characters or fewer."),
  ageConfirmed: z.literal("true", {
    error: "Confirm that you are at least 13 years old.",
  }),
});
