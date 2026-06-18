"use client"

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Grid3x3, Activity, Info } from "lucide-react"
import { DemandMatrixEditor } from "./demand-matrix-editor"
import { MultipliersPanel } from "./multipliers-panel"
import { DemandHeatmap } from "./demand-heatmap"
import { CoverageAnalysis } from "./coverage-analysis"

export function DemandMatrixWorkbench() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Operaciones · Programación
        </p>
        <h1 className="text-2xl font-semibold text-foreground text-balance">Matriz de Demanda</h1>
        <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
          Define los objetivos de personal por tipo de día, franja horaria y eventos especiales. El motor de
          programación optimiza la cobertura de demanda <strong>antes</strong> de equilibrar las horas de los
          empleados.
        </p>
      </div>

      {/* Priority callout */}
      <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-sm text-foreground text-pretty">
          La matriz de demanda tiene <strong>prioridad sobre el balance de horas semanales</strong>. Si un
          bloque cae por debajo de su <strong>mínimo</strong>, el horario se considera inválido; si cae por
          debajo del <strong>objetivo</strong>, Alfred sugiere refuerzos y turnos partidos.
        </p>
      </div>

      <Tabs defaultValue="editor">
        <TabsList>
          <TabsTrigger value="editor" className="gap-1.5">
            <Grid3x3 className="h-4 w-4" />
            Editor
          </TabsTrigger>
          <TabsTrigger value="visualization" className="gap-1.5">
            <Activity className="h-4 w-4" />
            Visualización
          </TabsTrigger>
        </TabsList>

        <TabsContent value="editor" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <DemandMatrixEditor />
            </div>
            <div>
              <MultipliersPanel />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="visualization" className="mt-6 space-y-6">
          <DemandHeatmap />
          <CoverageAnalysis />
        </TabsContent>
      </Tabs>
    </div>
  )
}
