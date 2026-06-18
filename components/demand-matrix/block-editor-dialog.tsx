"use client"

import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type { DemandBlock } from "@/lib/types/demand-matrix"

interface BlockEditorDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initial?: DemandBlock | null
  onSave: (block: Omit<DemandBlock, "id">) => void
}

const emptyForm = {
  start: "09:00",
  end: "13:00",
  target: 5,
  minimum: 4,
  is_peak: true,
  notes: "",
}

export function BlockEditorDialog({ open, onOpenChange, initial, onSave }: BlockEditorDialogProps) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setError(null)
      setForm(
        initial
          ? {
              start: initial.start,
              end: initial.end,
              target: initial.target,
              minimum: initial.minimum,
              is_peak: initial.is_peak,
              notes: initial.notes ?? "",
            }
          : emptyForm,
      )
    }
  }, [open, initial])

  const handleSave = () => {
    if (form.start >= form.end) {
      setError("La hora de fin debe ser posterior a la hora de inicio.")
      return
    }
    if (form.minimum > form.target) {
      setError("El mínimo no puede ser mayor que el objetivo.")
      return
    }
    onSave({
      start: form.start,
      end: form.end,
      target: Math.max(0, form.target),
      minimum: Math.max(0, form.minimum),
      is_peak: form.is_peak,
      notes: form.notes.trim() || undefined,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{initial ? "Editar bloque de demanda" : "Nuevo bloque de demanda"}</DialogTitle>
          <DialogDescription>
            Define el personal objetivo y mínimo para una franja horaria.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="start">Hora inicio</Label>
              <Input
                id="start"
                type="time"
                value={form.start}
                onChange={(e) => setForm((f) => ({ ...f, start: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="end">Hora fin</Label>
              <Input
                id="end"
                type="time"
                value={form.end}
                onChange={(e) => setForm((f) => ({ ...f, end: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="target">Empleados objetivo</Label>
              <Input
                id="target"
                type="number"
                min={0}
                value={form.target}
                onChange={(e) => setForm((f) => ({ ...f, target: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="minimum">Empleados mínimo</Label>
              <Input
                id="minimum"
                type="number"
                min={0}
                value={form.minimum}
                onChange={(e) => setForm((f) => ({ ...f, minimum: Number(e.target.value) }))}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <div>
              <Label htmlFor="peak" className="text-sm font-medium">
                Periodo pico
              </Label>
              <p className="text-xs text-muted-foreground">Prioridad máxima de cobertura</p>
            </div>
            <Switch
              id="peak"
              checked={form.is_peak}
              onCheckedChange={(v) => setForm((f) => ({ ...f, is_peak: v }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notas</Label>
            <Textarea
              id="notes"
              rows={2}
              placeholder="Ej: Cierre, recambio de turno..."
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>{initial ? "Guardar cambios" : "Agregar bloque"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
