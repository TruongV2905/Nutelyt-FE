import { CatalogPage } from "@/features/catalog/CatalogPage"
import { dietResource } from "@/features/catalog/catalogs.config"

export default function DietsPage() {
  return (
    <CatalogPage
      resource={dietResource}
      title="Chế độ ăn"
      description="Quản lý danh mục chế độ ăn dùng trong hồ sơ sức khỏe người dùng."
    />
  )
}
