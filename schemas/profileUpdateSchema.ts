import * as z from "zod";

export const profileUpdateSchema = z.object({
  // profileImage: z.instanceof(File).optional().or(z.string().optional()),
  fullName: z.string().min(1, "Full name is required"),
  email: z.email("Invalid email address"),
  timezone: z.string().optional(),
  emailSignature: z.string().optional(),
});

export type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>;
