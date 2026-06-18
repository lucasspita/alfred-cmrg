import DashboardLayout from "@/components/dashboard-layout"
import { BrandAssetWorkbench } from "@/components/brand-assets/brand-asset-workbench"

export default function BrandAssetsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-balance text-2xl font-bold text-foreground">Biblioteca de Assets de Marca</h1>
          <p className="mt-1 text-pretty text-muted-foreground">
            Repositorio central de fotos, videos, logos y materiales de campaña. Alfred recomienda qué usar para cada
            promoción, campaña o publicación.
          </p>
        </div>
        <BrandAssetWorkbench />
      </div>
    </DashboardLayout>
  )
}
