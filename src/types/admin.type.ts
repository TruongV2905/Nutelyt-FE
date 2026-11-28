import type {
  FeatureCode,
  Gender,
  MembershipPlanCode,
  Role,
  UserStatus,
} from "@/types/user.type";

export type {
  AdminUser,
  FeatureCode,
  Gender,
  MembershipPlanCode,
  Role,
  UserStatus,
} from "@/types/user.type";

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

export interface DailyUsagePoint {
  date: string;
  label: string;
  dayOfWeek: string;
  chatMessages: number;
  mealLogs: number;
  foodAnalyses: number;
  recipeAdjustments: number;
  aiGenerations: number;
  aiTokens: number;
  totalActivities: number;
}

export interface WeekdayUsagePoint {
  dayOfWeek: string;
  label: string;
  chatMessages: number;
  mealLogs: number;
  foodAnalyses: number;
  recipeAdjustments: number;
  totalActivities: number;
}

export interface HourlyUsagePoint {
  hour: number;
  label: string;
  chatMessages: number;
  totalActivities: number;
}

export interface FeatureBreakdownPoint {
  feature: FeatureCode;
  label: string;
  count: number;
  percentage: number;
}

export interface AdminUserMembershipSummary {
  currentPlan: MembershipPlanCode;
  dailyAiLimit: number;
  subscriptionStartedAt?: string | null;
  subscriptionExpiresAt?: string | null;
  totalPaidOrders: number;
  totalSpentVnd: number;
}

export interface AdminUserAppUsageSummary {
  windowDays: number;
  fromDate: string;
  toDate: string;
  timezone: string;
  activeDaysInWindow: number;
  activeDaysLast7Days: number;
  totalActivitiesInWindow: number;
  averageActivitiesPerActiveDay: number;
  averageActiveDaysPerWeek: number;
  lastActiveAt?: string | null;
  totalMealLogs: number;
  mealLogsInWindow: number;
  totalFoodAnalyses: number;
  foodAnalysesInWindow: number;
  totalRecipeAdjustments: number;
  recipeAdjustmentsInWindow: number;
}

export interface AdminUserAiChatUsageSummary {
  totalConversations: number;
  conversationsInWindow: number;
  totalUserMessages: number;
  userMessagesInWindow: number;
  userMessagesToday: number;
  totalAssistantMessages: number;
  chatActiveDaysInWindow: number;
  averageUserMessagesPerChatDay: number;
  lastChatAt?: string | null;
  totalAiGenerations: number;
  aiGenerationsInWindow: number;
  totalAiTokens: number;
  aiTokensInWindow: number;
}

export interface AdminUserUsageChart {
  windowDays: number;
  fromDate: string;
  toDate: string;
  timezone: string;
  dailySeries: DailyUsagePoint[];
  weekdaySeries: WeekdayUsagePoint[];
  hourlySeries: HourlyUsagePoint[];
  featureBreakdown: FeatureBreakdownPoint[];
}

export interface AdminUserDetailResponse {
  id: string;
  code?: string | null;
  email: string;
  phone?: string | null;
  fullName?: string | null;
  avatarUrl?: string | null;
  gender?: Gender | null;
  dateOfBirth?: string | null;
  role: Role;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
  membership: AdminUserMembershipSummary;
  appUsage: AdminUserAppUsageSummary;
  aiChatUsage: AdminUserAiChatUsageSummary;
  usageChart: AdminUserUsageChart;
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

export type RevenueOrderSortBy =
  | "paidAt"
  | "createdAt"
  | "amount"
  | "orderCode"
  | "planCode";

export interface AdminRevenueOrdersParams {
  page?: number;
  size?: number;
  sortBy?: RevenueOrderSortBy;
  direction?: "ASC" | "DESC";
  period?: RevenuePeriod;
  date?: string;
  planCode?: Extract<MembershipPlanCode, "PREMIUM_MONTHLY" | "PREMIUM_YEARLY">;
  search?: string;
}

export interface AdminRevenueOrderResponse {
  orderId: string;
  orderCode: string;
  planCode: MembershipPlanCode;
  amount: number;
  currency: string;
  status: "PAID";
  createdAt: string;
  expiresAt: string;
  paidAt: string;
  buyer?: {
    id: string;
    code?: string | null;
    email: string;
    phone?: string | null;
    fullName?: string | null;
    avatarUrl?: string | null;
    role: Role;
    status: UserStatus;
  } | null;
  subscription?: {
    id: string;
    planCode: MembershipPlanCode;
    status: "ACTIVE" | "EXPIRED" | "CANCELLED";
    active: boolean;
    startedAt: string;
    expiresAt: string;
    cancelledAt?: string | null;
  } | null;
  payment?: {
    sepayTransactionId: number;
    gateway?: string | null;
    referenceCode?: string | null;
    paymentCode?: string | null;
    transferAmount: number;
    transferType?: string | null;
    content?: string | null;
    transactionAt?: string | null;
  } | null;
}
