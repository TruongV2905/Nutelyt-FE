export interface CatalogItem {
  id: string;
  code: string;
  name: string;
  description?: string;
  iconName?: string;
  iconFamily?: string;
  displayOrder?: number;
  color?: string;
  isActive: boolean;
}

export interface CatalogItemRequest {
  code: string;
  name: string;
  description?: string;
  iconName?: string;
  iconFamily?: string;
  displayOrder?: number;
  color?: string;
  isActive?: boolean;
}

export interface CatalogItemStatusRequest {
  isActive: boolean;
}

export interface CatalogImportResult {
  totalRows: number;
  importedCount: number;
}

export type CatalogSortBy =
  | "code"
  | "name"
  | "displayOrder"
  | "color"
  | "isActive";
