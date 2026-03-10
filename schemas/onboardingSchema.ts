import * as z from "zod";

export const companyInfoSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(1, { message: "Company name is required" }),
  companyType: z
    .string()
    .trim()
    .min(1, { message: "Please select a company type" }),
  teamSize: z
    .string()
    .trim()
    .min(1, { message: "Please select your team size" }),
});
export const inviteMembersSchema = z.object({
  emails: z
    .array(
      z.object({
        email: z.email({ message: "Invalid email" }).or(z.literal("")),
        tenantRole: z.string(),
      })
    ),
    teamId: z.string(),
});

export const createTeamSchema = z.object({
  teamName: z
    .string()
    .trim()
    .min(1, { message: "Team name is required" }),
  teamIdentifier: z
    .string()
    .trim()
    .min(1, { message: "Team identifier is required" }),
  teamIcon: z.string().optional(),
});
