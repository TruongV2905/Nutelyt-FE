import {
  createMutationHook,
  createQueryHook,
} from "@/hooks/userAPI"
import type { PageResponse } from "@/types/common.starter"
import type {
  CatalogImportResult,
  CatalogItem,
  CatalogItemRequest,
  CatalogItemStatusRequest,
} from "@/types/catalog.type"

export interface CatalogListParams {
  page?: number
  size?: number
  sortBy?: string
  direction?: "ASC" | "DESC"
}

export interface CatalogResourceConfig {
  basePath: string
  queryKeyPrefix: string
}

export function createCatalogResource({ basePath, queryKeyPrefix }: CatalogResourceConfig) {
  const keys = {
    all: [queryKeyPrefix] as const,
    lists: () => [...keys.all, "list"] as const,
    list: (params: CatalogListParams) => [...keys.lists(), params] as const,
  }

  const useList = createQueryHook<PageResponse<CatalogItem>>(keys.lists(), basePath)

  const useCreate = createMutationHook<CatalogItem, CatalogItemRequest>({
    url: basePath,
    method: "POST",
    queryKeyToInvalidate: keys.lists(),
  })

  const useUpdate = createMutationHook<CatalogItem, CatalogItemRequest>({
    url: `${basePath}/:id`,
    method: "PUT",
    queryKeyToInvalidate: keys.lists(),
  })

  const useToggleStatus = createMutationHook<CatalogItem, CatalogItemStatusRequest>({
    url: `${basePath}/:id/status`,
    method: "PATCH",
    queryKeyToInvalidate: keys.lists(),
  })

  const useDelete = createMutationHook<null, undefined>({
    url: `${basePath}/:id`,
    method: "DELETE",
    queryKeyToInvalidate: keys.lists(),
  })

  const useImport = createMutationHook<CatalogImportResult, FormData>({
    url: `${basePath}/import`,
    method: "POST",
    queryKeyToInvalidate: keys.lists(),
  })

  return { keys, useList, useCreate, useUpdate, useToggleStatus, useDelete, useImport }
}

export type CatalogResource = ReturnType<typeof createCatalogResource>
