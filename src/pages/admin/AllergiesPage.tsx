import { CatalogPage } from "@/features/catalog/CatalogPage"
import { allergyResource } from "@/features/catalog/catalogs.config"

export default function AllergiesPage() {
  return (
    <CatalogPage
      resource={allergyResource}
      title="Dị ứng"
      description="Quản lý danh mục dị ứng dùng trong hồ sơ sức khỏe người dùng."
    />
  )
}
