import { CatalogPage } from "@/features/catalog/CatalogPage"
import { medicalConditionResource } from "@/features/catalog/catalogs.config"

export default function MedicalConditionsPage() {
  return (
    <CatalogPage
      resource={medicalConditionResource}
      title="Bệnh lý"
      description="Quản lý danh mục bệnh lý dùng trong hồ sơ sức khỏe người dùng."
    />
  )
}
