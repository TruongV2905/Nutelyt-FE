import { CatalogPage } from "@/features/catalog/CatalogPage"
import { healthGoalResource } from "@/features/catalog/catalogs.config"

export default function HealthGoalsPage() {
  return (
    <CatalogPage
      resource={healthGoalResource}
      title="Mục tiêu sức khỏe"
      description="Quản lý danh mục mục tiêu sức khỏe người dùng có thể lựa chọn."
    />
  )
}
