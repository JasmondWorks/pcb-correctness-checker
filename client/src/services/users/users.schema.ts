import { z } from "zod";
import { tenantEntitySchema } from "@/types/api";

export const userRoleSchema = z.enum([
  "admin",
  "quality_engineer",
  "operator",
  "assembler",
]);
export type UserRole = z.infer<typeof userRoleSchema>;

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  quality_engineer: "Quality engineer",
  operator: "Operator",
  assembler: "Assembler",
};

export const userSchema = tenantEntitySchema.extend({
  email: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  initials: z.string(),
  role: userRoleSchema,
  isActive: z.boolean(),
  lastActiveAt: z.string().nullable(),
});
export type User = z.infer<typeof userSchema>;

export function fullName(user: Pick<User, "firstName" | "lastName">) {
  return `${user.firstName} ${user.lastName}`;
}
