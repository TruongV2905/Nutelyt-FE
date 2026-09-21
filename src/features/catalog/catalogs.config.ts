import { createCatalogResource } from "@/features/catalog/catalogResource"

export const dietResource = createCatalogResource({
  basePath: "/api/diets",
  queryKeyPrefix: "diets",
})

export const healthGoalResource = createCatalogResource({
  basePath: "/api/health-goals",
  queryKeyPrefix: "health-goals",
})

export const medicalConditionResource = createCatalogResource({
  basePath: "/api/medical-conditions",
  queryKeyPrefix: "medical-conditions",
})

export const allergyResource = createCatalogResource({
  basePath: "/api/allergies",
  queryKeyPrefix: "allergies",
})
