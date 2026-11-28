export type Role = "ADMIN" | "CLIENT";

export type UserStatus = "ACTIVE" | "INACTIVE" | "BANNED";

export type Gender = "MALE" | "FEMALE" | "OTHER";

export type MembershipPlanCode = "BASIC" | "PREMIUM_MONTHLY" | "PREMIUM_YEARLY";

export type FeatureCode =
  | "AI_CHAT"
  | "MEAL_LOG"
  | "FOOD_ANALYSIS"
  | "RECIPE_ADJUSTMENT";

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName?: string;
  role: Role;
}

export interface AdminUser {
  id: string;
  code?: string | null;
  email: string;
  phone?: string | null;
  fullName?: string | null;
  avatarUrl?: string | null;
  role: Role;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}
