import type { Role, UserStatus } from "@/types/user.type";

export type { AdminUser } from "@/types/user.type";

export interface AdminUserListParams {
  page?: number;
  size?: number;
  sortBy?: "createdAt" | "updatedAt" | "email" | "fullName" | "code" | "status" | "role";
  direction?: "ASC" | "DESC";
  search?: string;
  status?: UserStatus;
  role?: Role;
}

export interface AdminUserStatusRequest {
  status: UserStatus;
}

export type RevenuePeriod = "DAY" | "MONTH" | "YEAR";

export interface RevenueParams {
  period?: RevenuePeriod;
  date?: string;
}

export interface RevenueResponse {
  period: RevenuePeriod;
  date: string;
  fromDate: string;
  toDate: string;
  timezone: string;
  currency: string;
  totalRevenue: number;
  paidOrders: number;
  generatedAt: string;
}
