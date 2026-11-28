export const ROUTE = {
  HOME: "/",
  LOGIN: "/auth/login",

  ADMIN: "/admin",
  ADMIN_DASHBOARD: "/admin",
  ADMIN_USERS: "/admin/users",
  ADMIN_USER_DETAIL: "/admin/users/:id",
  ADMIN_DIETS: "/admin/diets",
  ADMIN_HEALTH_GOALS: "/admin/health-goals",
  ADMIN_MEDICAL_CONDITIONS: "/admin/medical-conditions",
  ADMIN_ALLERGIES: "/admin/allergies",
  ADMIN_FOODS: "/admin/foods",
  ADMIN_RECIPES: "/admin/recipes",
  ADMIN_NUTRITION: "/admin/nutrition",
  ADMIN_NUTRIENT_RULES: "/admin/nutrient-rules",

  FORBIDDEN: "/403",
  NOT_FOUND: "/404",
} as const;
