"use client"

import { useEffect, useRef, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { UploadCloud, FileCheck2 } from "lucide-react"
import { useBrandAssets } from "@/lib/brand-asset-store"
import {
  type BrandAsset,
  type AssetType,
  type AssetCategory,
  type AssetSeason,
  ASSET_TYPES,
  ASSET_CATEGORIES,
  ASSET_SEASONS,
  ASSET_TYPE_LABELS,
  ASSET_CATEGORY_LABELS,
  ASSET_SEASON_LABELS,
  isVisualAsset,
} from "@/lib/types/brand-asset"

const MAX_PREVIEW_BYTES = 1_500_000 // keep localStorage healthy

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** When provided, the dialog edits this asset instead of creating one. */
  editing?: BrandAsset | null
}

const todayISO = () => new Date().toISOString().slice(0, 10)

export function AssetUploadDialog({ open, onOpenChange, editing }: Props) {
  const { addAsset, updateAsset } = useBrandAssets()
  const fileRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState("")
  const [type, setType] = useState<AssetType>("image")
  const [category, setCategory] = useState<AssetCategory>("coffee")
  const [season, setSeason] = useState<AssetSeason>("all_year")
  const [product, setProduct] = useState("")
  const [campaign, setCampaign] = useState("")
  const [source, setSource] = useState("")
  const [tags, setTags] = useState("")
  const [notes, setNotes] = useState("")
  const [uploadDate, setUploadDate] = useState(todayISO())
  const [expiration, setExpiration] = useState("")
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined)
  const [fileName, setFileName] = useState<string | undefined>(undefined)
  const [mimeType, setMimeType] = useState<string | undefined>(undefined)
  const [sizeBytes, setSizeBytes] = useState<number | undefined>(undefined)
  const [previewTooLarge, setPreviewTooLarge] = useState(false)

  useEffect(() => {
    if (!open) return
    if (editing) {
      setName(editing.name)
      setType(editing.type)
      setCategory(editing.category)
      setSeason(editing.season)
      setProduct(editing.product ?? "")
      setCampaign(editing.campaign ?? "")
      setSource(editing.source ?? "")
      setTags(editing.tags.join(", "))
      setNotes(editing.notes ?? "")
      setUploadDate(editing.upload_date)
      setExpiration(editing.expiration_date ?? "")
      setPreviewUrl(editing.preview_url)
      setFileName(editing.file_name)
      setMimeType(editing.mime_type)
      setSizeBytes(editing.size_bytes)
    } else {
      setName("")
      setType("image")
      setCategory("coffee")
      setSeason("all_year")
      setProduct("")
      setCampaign("")
      setSource("")
      setTags("")
      setNotes("")
      setUploadDate(todayISO())
      setExpiration("")
      setPreviewUrl(undefined)
      setFileName(undefined)
      setMimeType(undefined)
      setSizeBytes(undefined)
    }
    setPreviewTooLarge(false)
  }, [open, editing])

  function handleFile(file: File) {
    setFileName(file.name)
    setMimeType(file.type)
    setSizeBytes(file.size)
    if (!name) setName(file.name.replace(/\.[^.]+$/, ""))
    // Auto-detect type from MIME
    if (file.type.startsWith("video/")) setType("video")
    else if (file.type === "application/pdf") setType("brand_guidelines")
    else if (file.type.startsWith("image/")) setType((t) => (t === "video" || t === "brand_guidelines" ? "image" : t))

    // Generate an inline preview only for reasonably small images
    if (file.type.startsWith("image/") && file.size <= MAX_PREVIEW_BYTES) {
      const reader = new FileReader()
      reader.onload = () => setPreviewUrl(reader.result as string)
      reader.readAsDataURL(file)
      setPreviewTooLarge(false)
    } else {
      setPreviewUrl(undefined)
      setPreviewTooLarge(file.type.startsWith("image/"))
    }
  }

  function handleSave() {
    const payload = {
      name: name.trim() || fileName || "Asset sin nombre",
      type,
      category,
      season,
      product: product.trim() || undefined,
      campaign: campaign.trim() || undefined,
      source: source.trim() || undefined,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      notes: notes.trim() || undefined,
      upload_date: uploadDate,
      expiration_date: expiration || undefined,
      preview_url: previewUrl,
      file_name: fileName,
      mime_type: mimeType,
      size_bytes: sizeBytes,
    }

    if (editing) {
      updateAsset(editing.id, payload)
    } else {
      addAsset(payload)
    }
    onOpenChange(false)
  }

  const showFilePicker = !editing

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{editing ? "Editar asset" : "Subir nuevo asset"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Actualizá los datos del asset de marca."
              : "Cargá imágenes, videos, PDFs o archivos de campaña. El material no se conecta a sistemas externos todavía."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          {showFilePicker && (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/40 px-4 py-8 text-center transition-colors hover:border-primary hover:bg-muted"
            >
              {fileName ? (
                <>
                  <FileCheck2 className="h-7 w-7 text-primary" />
                  <span className="text-sm font-medium text-foreground">{fileName}</span>
                  <span className="text-xs text-muted-foreground">Hacé clic para reemplazar</span>
                </>
              ) : (
                <>
                  <UploadCloud className="h-7 w-7 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Seleccionar archivo</span>
                  <span className="text-xs text-muted-foreground">Imágenes, videos, PDF o kits de campaña</span>
                </>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*,video/*,application/pdf,.zip"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) handleFile(f)
                }}
              />
            </button>
          )}
          {previewTooLarge && (
            <p className="text-xs text-amber-600">
              La imagen es grande, se guardará la ficha sin vista previa persistente (solo fundamentos, sin
              almacenamiento externo).
            </p>
          )}
          {previewUrl && isVisualAsset(type) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl || "/placeholder.svg"} alt="Vista previa" className="max-h-40 rounded-md object-contain" />
          )}

          <div className="grid gap-2">
            <Label htmlFor="asset-name">Nombre del asset</Label>
            <Input id="asset-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Cappuccino - Foto principal" />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label>Tipo</Label>
              <Select value={type} onValueChange={(v) => setType(v as AssetType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ASSET_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{ASSET_TYPE_LABELS[t]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Categoría</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as AssetCategory)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ASSET_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{ASSET_CATEGORY_LABELS[c]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Temporada</Label>
              <Select value={season} onValueChange={(v) => setSeason(v as AssetSeason)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ASSET_SEASONS.map((s) => (
                    <SelectItem key={s} value={s}>{ASSET_SEASON_LABELS[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="asset-product">Producto</Label>
              <Input id="asset-product" value={product} onChange={(e) => setProduct(e.target.value)} placeholder="Ej: Cappuccino" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="asset-campaign">Campaña</Label>
              <Input id="asset-campaign" value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="Ej: Desayunos de invierno" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="asset-source">Origen / Fuente</Label>
              <Input id="asset-source" value={source} onChange={(e) => setSource(e.target.value)} placeholder="Ej: Fotógrafo interno, Masterbrand" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="asset-tags">Tags (separados por coma)</Label>
              <Input id="asset-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="café, promo, instagram" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="asset-upload-date">Fecha de carga</Label>
              <Input id="asset-upload-date" type="date" value={uploadDate} onChange={(e) => setUploadDate(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="asset-expiration">Vencimiento (opcional)</Label>
              <Input id="asset-expiration" type="date" value={expiration} onChange={(e) => setExpiration(e.target.value)} />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="asset-notes">Notas</Label>
            <Textarea id="asset-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Detalles de uso, derechos, restricciones..." rows={3} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={!name.trim() && !fileName}>
            {editing ? "Guardar cambios" : "Agregar al library"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
