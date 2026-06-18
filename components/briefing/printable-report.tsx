import type { ExecutiveBriefing } from "@/lib/types/executive-briefing"
import { STATUS_STYLES } from "./briefing-visuals"

// ============================================
// PRINTABLE EXECUTIVE REPORT
// Clean, text-forward layout meant for printing / PDF export.
// Hidden on screen, shown only in print via the `print:block` wrapper
// applied by the hub. Avoids color-only cues so it reads well on paper.
// ============================================

const PERIOD_LABEL: Record<ExecutiveBriefing["period"], string> = {
  daily: "Informe Ejecutivo Diario",
  weekly: "Informe Ejecutivo Semanal",
  monthly: "Informe Ejecutivo Mensual",
}

function formatGenerated(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleString("es-AR", { dateStyle: "long", timeStyle: "short" })
}

export function PrintableReport({ briefing }: { briefing: ExecutiveBriefing }) {
  return (
    <div className="mx-auto max-w-[800px] bg-white p-8 text-black">
      {/* Header */}
      <header className="mb-6 border-b border-gray-300 pb-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">Café Martínez Río Gallegos — Alfred</p>
        <h1 className="mt-1 text-2xl font-bold">{PERIOD_LABEL[briefing.period]}</h1>
        <div className="mt-1 flex items-center justify-between text-sm text-gray-600">
          <span>{briefing.period_label}</span>
          <span>Estado: {STATUS_STYLES[briefing.status].label}</span>
        </div>
        <p className="mt-2 text-sm text-gray-800">{briefing.headline}</p>
        <p className="mt-1 text-[11px] text-gray-400">Generado para Lucas Spitaleri · {formatGenerated(briefing.generated_at)}</p>
      </header>

      {/* Metrics */}
      <section className="mb-6">
        <div className="grid grid-cols-4 gap-3">
          {briefing.metrics.map((m) => (
            <div key={m.label} className="rounded border border-gray-200 p-2 text-center">
              <p className="text-[10px] uppercase text-gray-500">{m.label}</p>
              <p className="text-lg font-bold">{m.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recommendations */}
      <section className="mb-6 break-inside-avoid">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-gray-700">Recomendaciones de Alfred</h2>
        <ReportList title="Top 5 prioridades" items={briefing.top_priorities.map((i) => `${i.title}${i.meta ? ` (${i.meta})` : ""}`)} />
        <ReportList title="Riesgos operativos" items={briefing.operational_risks.map((i) => i.title)} />
        <ReportList title="Oportunidades de marketing" items={briefing.marketing_opportunities.map((i) => `${i.title}${i.meta ? ` — ${i.meta}` : ""}`)} />
        <ReportList title="Acciones recomendadas" items={briefing.recommended_actions.map((r) => r.text)} ordered />
      </section>

      {/* Sections */}
      <section>
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-gray-700">Detalle operativo</h2>
        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
          {briefing.sections.map((s) => (
            <div key={s.key} className="break-inside-avoid">
              <h3 className="text-xs font-bold text-gray-800">
                {s.title} {s.items.length > 0 && <span className="text-gray-400">({s.items.length})</span>}
              </h3>
              {s.items.length > 0 ? (
                <ul className="mt-1 list-disc pl-4 text-[11px] leading-snug text-gray-700">
                  {s.items.map((it) => (
                    <li key={it.id}>
                      {it.time ? `${it.time} · ` : ""}
                      {it.title}
                      {it.meta ? ` (${it.meta})` : ""}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-[11px] italic text-gray-400">{s.empty}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-8 border-t border-gray-300 pt-3 text-center text-[10px] text-gray-400">
        Informe generado automáticamente por Alfred · Asistente Ejecutivo de Operaciones
      </footer>
    </div>
  )
}

function ReportList({ title, items, ordered }: { title: string; items: string[]; ordered?: boolean }) {
  if (items.length === 0) return null
  return (
    <div className="mb-3 break-inside-avoid">
      <p className="text-xs font-semibold text-gray-800">{title}</p>
      {ordered ? (
        <ol className="mt-0.5 list-decimal pl-5 text-[11px] leading-snug text-gray-700">
          {items.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ol>
      ) : (
        <ul className="mt-0.5 list-disc pl-5 text-[11px] leading-snug text-gray-700">
          {items.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
