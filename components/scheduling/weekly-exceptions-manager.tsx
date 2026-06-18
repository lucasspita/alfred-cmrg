"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import {
  CalendarOff,
  Plus,
  Pencil,
  Trash2,
  Plane,
  Stethoscope,
  Ban,
  Clock,
  Sparkles,
  TrendingUp,
  UserX,
  AlertTriangle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useWeeklyExceptions } from "@/lib/weekly-exceptions-store"
import { realEmployees } from "@/lib/real-employees-data"
import {
  type WeeklyException,
  type WeeklyExceptionType,
  type ExceptionPriority,
  type SpecialDemandKind,
  EXCEPTION_TYPE_LABELS,
  EXCEPTION_TYPE_DESCRIPTIONS,
  PRIORITY_LABELS,
  SPECIAL_DEMAND_LABELS,
} from "@/lib/types/weekly-exceptions"

const EMPLOYEE_OPTIONS = realEmployees
  .filter((e) => e.employment.status === "active")
  .map((e) => ({ id: e.id, name: `${e.personal.first_name} ${e.personal.last_name}` }))

const EMPLOYEE_NAME: Record<string, string> = Object.fromEntries(
  EMPLOYEE_OPTIONS.map((e) => [e.id, e.name]),
)

const TYPE_META: Record<
  WeeklyExceptionType,
  { icon: React.ElementType; className: string }
> = {
  unavailable: { icon: UserX, className: "bg-chart-3/15 text-chart-3 border-chart-3/30" },
  vacation: { icon: Plane, className: "bg-chart-1/15 text-chart-1 border-chart-1/30" },
  sick_leave: { icon: Stethoscope, className: "bg-destructive/15 text-destructive border-destructive/30" },
  no_split_shifts: { icon: Ban, className: "bg-chart-4/15 text-chart-4 border-chart-4/30" },
  limited_availability: { icon: Clock, className: "bg-chart-3/15 text-chart-3 border-chart-3/30" },
  extra_availability: { icon: Sparkles, className: "bg-chart-2/15 text-chart-2 border-chart-2/30" },
  special_demand: { icon: TrendingUp, className: "bg-chart-5/15 text-chart-5 border-chart-5/30" },
}

const PRIORITY_META: Record<ExceptionPriority, string> = {
  normal: "bg-secondary text-muted-foreground border-border",
  high: "bg-chart-3/15 text-chart-3 border-chart-3/30",
  critical: "bg-destructive/15 text-destructive border-destructive/30",
}

const ALL_TYPES: WeeklyExceptionType[] = [
  "unavailable",
  "vacation",
  "sick_leave",
  "no_split_shifts",
  "limited_availability",
  "extra_availability",
  "special_demand",
]

const ALL_DEMAND_KINDS: SpecialDemandKind[] = [
  "holiday",
  "long_weekend",
  "payday",
  "local_event",
  "bad_weather",
  "promotion",
]

type FormState = Omit<WeeklyException, "id" | "created_at">

function todayISO(): string {
  return new Date().toISOString().split("T")[0]
}

function emptyForm(): FormState {
  return {
    type: "unavailable",
    employee_id: EMPLOYEE_OPTIONS[0]?.id,
    start_date: todayISO(),
    end_date: todayISO(),
    start_time: "09:00",
    end_time: "14:00",
    applies_all_day: true,
    priority: "normal",
    notes: "",
    staffing_multiplier: 1.2,
    demand_kind: "holiday",
  }
}

function formatDateRange(start: string, end: string): string {
  if (start === end) return start
  return `${start} → ${end}`
}

export function WeeklyExceptionsManager({ compact = false }: { compact?: boolean }) {
  const { exceptions, addException, updateException, deleteException } = useWeeklyExceptions()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm())
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const isEmployeeScoped = form.type !== "special_demand"
  const showTimeWindow =
    !form.applies_all_day &&
    (form.type === "unavailable" ||
      form.type === "limited_availability" ||
      form.type === "extra_availability")
  const isDemandEvent = form.type === "special_demand"

  const sorted = useMemo(
    () =>
      [...exceptions].sort((a, b) => {
        const order: ExceptionPriority[] = ["critical", "high", "normal"]
        return order.indexOf(a.priority) - order.indexOf(b.priority)
      }),
    [exceptions],
  )

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm())
    setDialogOpen(true)
  }

  const openEdit = (ex: WeeklyException) => {
    setEditingId(ex.id)
    const { id, created_at, ...rest } = ex
    setForm({ ...emptyForm(), ...rest })
    setDialogOpen(true)
  }

  const handleSave = () => {
    const payload: FormState = {
      ...form,
      employee_id: form.type === "special_demand" ? undefined : form.employee_id,
      // For full-blocking types, force all-day
      applies_all_day:
        form.type === "vacation" || form.type === "sick_leave" || form.type === "no_split_shifts"
          ? true
          : form.applies_all_day,
    }
    if (editingId) updateException(editingId, payload)
    else addException(payload)
    setDialogOpen(false)
  }

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <CalendarOff className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold text-foreground">
                Excepciones de la Semana
              </CardTitle>
              <p className="mt-0.5 text-sm text-muted-foreground text-pretty">
                Reglas temporales que anulan la disponibilidad normal antes de generar el horario.
              </p>
            </div>
          </div>
          <Button onClick={openCreate} size="sm" className="shrink-0">
            <Plus className="mr-1.5 h-4 w-4" />
            Agregar excepción
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border py-8 text-center">
            <CalendarOff className="h-6 w-6 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">Sin excepciones esta semana</p>
            <p className="max-w-sm text-xs text-muted-foreground text-pretty">
              Agrega vacaciones, licencias, disponibilidad limitada o eventos especiales para que Alfred
              los respete como restricciones estrictas.
            </p>
          </div>
        ) : (
          sorted.map((ex) => {
            const meta = TYPE_META[ex.type]
            const Icon = meta.icon
            return (
              <div
                key={ex.id}
                className="flex items-start gap-3 rounded-lg border border-border bg-secondary/30 p-3"
              >
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-md border",
                    meta.className,
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      {ex.type === "special_demand"
                        ? ex.demand_kind
                          ? SPECIAL_DEMAND_LABELS[ex.demand_kind]
                          : "Evento especial"
                        : EMPLOYEE_NAME[ex.employee_id || ""] || "Empleado"}
                    </span>
                    <Badge variant="outline" className={cn("gap-1 text-xs", meta.className)}>
                      {EXCEPTION_TYPE_LABELS[ex.type]}
                    </Badge>
                    {ex.priority !== "normal" && (
                      <Badge variant="outline" className={cn("text-xs", PRIORITY_META[ex.priority])}>
                        {PRIORITY_LABELS[ex.priority]}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDateRange(ex.start_date, ex.end_date)}
                    {!ex.applies_all_day && ex.start_time && ex.end_time
                      ? ` · ${ex.start_time}–${ex.end_time}`
                      : " · Todo el día"}
                    {isDemandSummary(ex)}
                  </p>
                  {ex.notes && (
                    <p className="mt-1 text-xs text-muted-foreground text-pretty">{ex.notes}</p>
                  )}
                </div>
                {!compact && (
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEdit(ex)}
                      aria-label="Editar excepción"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => setDeleteId(ex.id)}
                      aria-label="Eliminar excepción"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            )
          })
        )}
      </CardContent>

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar excepción" : "Nueva excepción semanal"}</DialogTitle>
            <DialogDescription>
              Define una regla temporal para esta semana. Alfred la aplicará como restricción estricta.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Type */}
            <div className="space-y-1.5">
              <Label htmlFor="ex-type">Tipo de excepción</Label>
              <Select value={form.type} onValueChange={(v) => setField("type", v as WeeklyExceptionType)}>
                <SelectTrigger id="ex-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {EXCEPTION_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground text-pretty">
                {EXCEPTION_TYPE_DESCRIPTIONS[form.type]}
              </p>
            </div>

            {/* Employee (hidden for special demand) */}
            {isEmployeeScoped && (
              <div className="space-y-1.5">
                <Label htmlFor="ex-emp">Empleado</Label>
                <Select
                  value={form.employee_id}
                  onValueChange={(v) => setField("employee_id", v)}
                >
                  <SelectTrigger id="ex-emp">
                    <SelectValue placeholder="Seleccionar empleado" />
                  </SelectTrigger>
                  <SelectContent>
                    {EMPLOYEE_OPTIONS.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Special demand event details */}
            {isDemandEvent && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ex-demand">Tipo de evento</Label>
                  <Select
                    value={form.demand_kind}
                    onValueChange={(v) => setField("demand_kind", v as SpecialDemandKind)}
                  >
                    <SelectTrigger id="ex-demand">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_DEMAND_KINDS.map((k) => (
                        <SelectItem key={k} value={k}>
                          {SPECIAL_DEMAND_LABELS[k]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ex-mult">Aumento de personal</Label>
                  <Select
                    value={String(form.staffing_multiplier ?? 1.2)}
                    onValueChange={(v) => setField("staffing_multiplier", Number(v))}
                  >
                    <SelectTrigger id="ex-mult">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1.2">+20%</SelectItem>
                      <SelectItem value="1.4">+40%</SelectItem>
                      <SelectItem value="1.6">+60%</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Dates */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ex-start">Fecha inicio</Label>
                <Input
                  id="ex-start"
                  type="date"
                  value={form.start_date}
                  onChange={(e) => setField("start_date", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ex-end">Fecha fin</Label>
                <Input
                  id="ex-end"
                  type="date"
                  value={form.end_date}
                  min={form.start_date}
                  onChange={(e) => setField("end_date", e.target.value)}
                />
              </div>
            </div>

            {/* All day toggle - only meaningful for time-windowed types */}
            {(form.type === "unavailable" ||
              form.type === "limited_availability" ||
              form.type === "extra_availability") && (
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <Label htmlFor="ex-allday" className="text-sm">
                    Aplica todo el día
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Desactiva para limitar a una ventana horaria.
                  </p>
                </div>
                <Switch
                  id="ex-allday"
                  checked={form.applies_all_day}
                  onCheckedChange={(v) => setField("applies_all_day", v)}
                />
              </div>
            )}

            {/* Time window */}
            {showTimeWindow && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ex-tstart">Hora inicio</Label>
                  <Input
                    id="ex-tstart"
                    type="time"
                    value={form.start_time}
                    onChange={(e) => setField("start_time", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ex-tend">Hora fin</Label>
                  <Input
                    id="ex-tend"
                    type="time"
                    value={form.end_time}
                    onChange={(e) => setField("end_time", e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Priority */}
            <div className="space-y-1.5">
              <Label htmlFor="ex-priority">Prioridad</Label>
              <Select
                value={form.priority}
                onValueChange={(v) => setField("priority", v as ExceptionPriority)}
              >
                <SelectTrigger id="ex-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["normal", "high", "critical"] as ExceptionPriority[]).map((p) => (
                    <SelectItem key={p} value={p}>
                      {PRIORITY_LABELS[p]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <Label htmlFor="ex-notes">Notas</Label>
              <Textarea
                id="ex-notes"
                rows={2}
                placeholder="Detalle opcional…"
                value={form.notes}
                onChange={(e) => setField("notes", e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={isEmployeeScoped && !form.employee_id}>
              {editingId ? "Guardar cambios" : "Agregar excepción"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              Eliminar excepción
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La regla dejará de aplicarse al generar el horario.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteId) deleteException(deleteId)
                setDeleteId(null)
              }}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}

function isDemandSummary(ex: WeeklyException): string {
  if (ex.type !== "special_demand") return ""
  const pct = Math.round(((ex.staffing_multiplier ?? 1.2) - 1) * 100)
  return ` · +${pct}% personal`
}
