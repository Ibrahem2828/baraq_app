import { z } from "zod";

export const requiredStringSchema = z.string().trim().min(1, "This field is required.");
export const emailSchema = z.email("Please enter a valid email address.");
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long.");
