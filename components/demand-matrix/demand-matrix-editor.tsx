"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Plus, Pencil, Trash2, Flame, Clock, RotateCcw } from "lucide-react"
import { useDemandMatrix } from "@/lib/demand-matrix-store"
import {
  DEMAND_DAY_TYPES,
  DEMAND_DAY_LABELS,
  dayDemandHours,
  type DemandBlock,
  type DemandDayType,
} from "@/lib/types/demand-matrix"
import { BlockEditorDialog } from "./block-editor-dialog"
import { cn } from "@/lib/utils"

export function DemandMatrixEditor() {
  const { matrix, addBlock, updateBlock, deleteBlock, resetMatrix } = useDemandMatrix()
  const [activeDay, setActiveDay] = useState<DemandDayType>("monday")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<DemandBlock | null>(null)
  const [resetOpen, setResetOpen] = useState(false)

  const openNew = () => {
    setEditing(null)
    setDialogOpen(true)
  }
  const openEdit = (block: DemandBlock) => {
    setEditing(block)
    setDialogOpen(true)
  }
  const handleSave = (block: Omit<DemandBlock, "id">) => {
    if (editing) updateBlock(activeDay, editing.id, block)
    else addBlock(activeDay, block)
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <Tabs value={activeDay} onValueChange={(v) => setActiveDay(v as DemandDayType)}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <TabsList className="flex h-auto flex-wrap justify-start gap-1 bg-transparent p-0">
              {DEMAND_DAY_TYPES.map((day) => (
                <TabsTrigger
                  key={day}
                  value={day}
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  {DEMAND_DAY_LABELS[day]}
                </TabsTrigger>
              ))}
            </TabsList>
            <Button variant="ghost" size="sm" onClick={() => setResetOpen(true)}>
              <RotateCcw className="mr-1 h-3.5 w-3.5" />
              Restablecer
            </Button>
          </div>

          {DEMAND_DAY_TYPES.map((day) => {
            const blocks = matrix[day]
            const totalHours = dayDemandHours(blocks)
            return (
              <TabsContent key={day} value={day} className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    {blocks.length} bloque(s) ·{" "}
                    <span className="tabular-nums">{totalHours.toFixed(0)}</span> horas-persona de demanda
                  </p>
                  <Button size="sm" onClick={openNew}>
                    <Plus className="mr-1 h-4 w-4" />
                    Agregar bloque
                  </Button>
                </div>

                {blocks.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
                    Sin bloques de demanda para {DEMAND_DAY_LABELS[day]}.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {blocks.map((b) => (
                      <div
                        key={b.id}
                        className={cn(
                          "flex items-center gap-3 rounded-lg border p-3",
                          b.is_peak ? "border-primary/30 bg-primary/5" : "border-border",
                        )}
                      >
                        <div className="flex w-28 shrink-0 items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium tabular-nums text-foreground">
                            {b.start}-{b.end}
                          </span>
                        </div>

                        <div className="flex flex-1 flex-wrap items-center gap-2">
                          <Badge variant="outline" className="tabular-nums">
                            Objetivo {b.target}
                          </Badge>
                          <Badge variant="secondary" className="tabular-nums">
                            Mínimo {b.minimum}
                          </Badge>
                          {b.is_peak && (
                            <Badge className="gap-1 bg-primary/15 text-primary hover:bg-primary/15">
                              <Flame className="h-3 w-3" />
                              Pico
                            </Badge>
                          )}
                          {b.notes && (
                            <span className="truncate text-xs text-muted-foreground">{b.notes}</span>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEdit(b)}
                            aria-label="Editar bloque"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => deleteBlock(day, b.id)}
                            aria-label="Eliminar bloque"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            )
          })}
        </Tabs>
      </CardContent>

      <BlockEditorDialog open={dialogOpen} onOpenChange={setDialogOpen} initial={editing} onSave={handleSave} />

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restablecer matriz de demanda</AlertDialogTitle>
            <AlertDialogDescription>
              Esto restaurará todos los bloques de todos los días a los valores predeterminados. Esta acción no
              se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                resetMatrix()
                setResetOpen(false)
              }}
            >
              Restablecer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
