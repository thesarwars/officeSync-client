import * as z from "zod";

export const profileUpdateSchema = z.object({
  avatarUrl: z.instanceof(File).optional(),
  displayName: z.string().optional(),
  email: z.email("Invalid email address").optional().or(z.literal("")),
  timezone: z.string().optional(),
  signature: z.string().optional(),
});

export type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>;
