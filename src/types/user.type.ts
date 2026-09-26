export type Role = "ADMIN" | "CLIENT";

export type UserStatus = "ACTIVE" | "INACTIVE" | "BANNED";

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName?: string;
  role: Role;
}

export interface AdminUser {
  id: string;
  code: string;
  email: string;
  phone?: string;
  fullName?: string;
  avatarUrl?: string;
  role: Role;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}
