// ============================================
// SALES -> MARKETING BRIDGE
// Turns real extracted sales data into marketing recommendations and insights,
// fulfilling the spec: product opportunities, promotion ideas, weekend / family
// campaigns, slow-day promotions and seasonal suggestions, all derived from the
// most recent uploaded sales report.
// ============================================

import type { ExtractedSalesData, DailySales, HourlySales } from "@/lib/types/sales-report"
import type { MarketingSuggestion } from "@/lib/types/marketing-planner"

function mid(prefix = "smk"): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}

function money(n: number): string {
  return `$${Math.round(n).toLocaleString("es-AR")}`
}

const WEEKDAY_ES: Record<string, string> = {
  Monday: "lunes",
  Tuesday: "martes",
  Wednesday: "miércoles",
  Thursday: "jueves",
  Friday: "viernes",
  Saturday: "sábado",
  Sunday: "domingo",
}

function bestDay(days: DailySales[]): DailySales | null {
  if (!days.length) return null
  return days.reduce((best, d) => (d.totalSales > best.totalSales ? d : best))
}
function worstDay(days: DailySales[]): DailySales | null {
  if (!days.length) return null
  return days.reduce((worst, d) => (d.totalSales < worst.totalSales ? d : worst))
}
function weakestHours(hours: HourlySales[]): HourlySales[] {
  // Daytime hours (10-17) with the lowest sales — candidates for promos.
  const day = hours.filter((h) => h.hour >= 10 && h.hour <= 17)
  return [...day].sort((a, b) => a.totalSales - b.totalSales).slice(0, 2)
}

function seasonForMonth(month: number): {
  label: string
  category: MarketingSuggestion["category"]
  idea: string
} {
  // Southern hemisphere seasons (Argentina).
  if (month >= 2 && month <= 4)
    return { label: "otoño", category: "seasonal_drinks", idea: "lattes especiados y opciones calientes de otoño" }
  if (month >= 5 && month <= 7)
    return { label: "invierno", category: "seasonal_drinks", idea: "submarinos, chocolates calientes y cafés intensos" }
  if (month >= 8 && month <= 10)
    return { label: "primavera", category: "seasonal_drinks", idea: "bebidas frías y meriendas al aire libre" }
  return { label: "verano", category: "seasonal_drinks", idea: "cold brew, frappés y bebidas heladas" }
}

/**
 * Build marketing suggestions from the latest uploaded sales report.
 * Returns an empty array when there is no usable data.
 */
export function buildSalesMarketingSuggestions(
  data: ExtractedSalesData | null,
  anchorISO = new Date().toISOString().slice(0, 10),
): MarketingSuggestion[] {
  if (!data) return []
  const out: MarketingSuggestion[] = []
  const days = data.salesByDay ?? []
  const products = data.topProducts ?? []
  const hours = data.salesByHour ?? []

  const top = bestDay(days)
  const low = worstDay(days)
  const avgTicket = data.ticketData?.averageTicketValue ?? 0

  // 1. Slow-day promotion ------------------------------------------------------
  if (low && top && low.dayOfWeek !== top.dayOfWeek) {
    const gap = Math.round(((top.totalSales - low.totalSales) / top.totalSales) * 100)
    out.push({
      id: mid(),
      title: `Promo para levantar los ${WEEKDAY_ES[low.dayOfWeek] ?? low.dayOfWeek}`,
      rationale: `El ${WEEKDAY_ES[low.dayOfWeek] ?? low.dayOfWeek} fue el día más flojo (${money(
        low.totalSales,
      )}), ${gap}% por debajo del mejor día. Una promo 2x1 o combo café+factura puede recuperar tráfico.`,
      content_type: "promotion",
      objective: "sales",
      category: "merienda",
      priority: "high",
      kind: "promotion",
    })
  }

  // 2. Weekend campaign --------------------------------------------------------
  const weekend = days.filter((d) => d.dayOfWeek === "Saturday" || d.dayOfWeek === "Sunday")
  if (weekend.length) {
    const weekendSales = weekend.reduce((sum, d) => sum + d.totalSales, 0)
    const totalSales = days.reduce((sum, d) => sum + d.totalSales, 0)
    const share = totalSales ? Math.round((weekendSales / totalSales) * 100) : 0
    out.push({
      id: mid(),
      title: "Campaña de fin de semana: merienda compartida",
      rationale: `El fin de semana representó ${share}% de la facturación (${money(
        weekendSales,
      )}). Reforzá con una campaña de merienda para compartir y aumentá el ticket grupal.`,
      content_type: "campaign",
      objective: "sales",
      category: "merienda",
      priority: "high",
      kind: "promotion",
    })
  }

  // 3. Family campaign ---------------------------------------------------------
  out.push({
    id: mid(),
    title: "Campaña familiar de fin de semana",
    rationale:
      "Aprovechá el flujo de fin de semana con una propuesta para familias: combo infantil + café para los padres y un rincón con actividades para chicos.",
    content_type: "campaign",
    objective: "awareness",
    category: "family_events",
    priority: "medium",
    kind: "community",
  })

  // 4. Product opportunity (top performer push) --------------------------------
  if (products.length) {
    const star = products[0]
    out.push({
      id: mid(),
      title: `Destacá tu producto estrella: ${star.productName}`,
      rationale: `${star.productName} lideró las ventas con ${star.quantitySold} unidades (${money(
        star.totalRevenue,
      )}). Mostralo en redes y armá un combo alrededor para empujar el ticket.`,
      content_type: "post",
      objective: "sales",
      category: categoryForProduct(star.category),
      priority: "high",
      kind: "product_push",
    })

    // 5. Underperformer opportunity --------------------------------------------
    const laggard = products[products.length - 1]
    if (products.length > 2 && laggard && laggard.productName !== star.productName) {
      out.push({
        id: mid(),
        title: `Impulsá un producto con potencial: ${laggard.productName}`,
        rationale: `${laggard.productName} quedó último entre los más vendidos. Una promoción puntual o un reel mostrándolo puede mejorar su rotación.`,
        content_type: "reel",
        objective: "awareness",
        category: categoryForProduct(laggard.category),
        priority: "medium",
        kind: "product_push",
      })
    }
  }

  // 6. Off-peak / happy hour ---------------------------------------------------
  const weak = weakestHours(hours)
  if (weak.length) {
    const labels = weak.map((h) => h.label).join(" y ")
    out.push({
      id: mid(),
      title: `Happy hour en horario flojo (${labels})`,
      rationale: `Las horas de ${labels} mostraron la menor venta del día. Un happy hour con descuento en café o pastelería puede llenar ese bache.`,
      content_type: "promotion",
      objective: "sales",
      category: "takeaway",
      priority: "medium",
      kind: "promotion",
    })
  }

  // 7. Average-ticket combo ----------------------------------------------------
  if (avgTicket > 0) {
    out.push({
      id: mid(),
      title: "Combo para subir el ticket promedio",
      rationale: `El ticket promedio fue de ${money(
        avgTicket,
      )}. Ofrecé un combo café + producto de pastelería a precio sugerido para elevarlo en la semana.`,
      content_type: "promotion",
      objective: "sales",
      category: "breakfast",
      priority: "medium",
      kind: "product_push",
    })
  }

  // 8. Seasonal suggestion -----------------------------------------------------
  const season = seasonForMonth(new Date(anchorISO).getMonth())
  out.push({
    id: mid(),
    title: `Sugerencia de temporada (${season.label})`,
    rationale: `Estamos en ${season.label}: destacá ${season.idea} para acompañar la estacionalidad y diferenciar la carta.`,
    content_type: "post",
    objective: "awareness",
    category: season.category,
    priority: "low",
    kind: "content",
  })

  return out
}

function categoryForProduct(productCategory: string): MarketingSuggestion["category"] {
  const c = productCategory.toLowerCase()
  if (c.includes("pastr") || c.includes("pastel")) return "merienda"
  if (c.includes("cold")) return "seasonal_drinks"
  if (c.includes("coffee") || c.includes("café") || c.includes("cafe")) return "coffee_beans"
  return "takeaway"
}

// ---- Sales insight cards (for the Sales Insights panel) ----

export interface SalesInsight {
  label: string
  value: string
  detail: string
  tone: "positive" | "neutral" | "warning"
}

export function buildSalesInsights(data: ExtractedSalesData | null): SalesInsight[] {
  if (!data) return []
  const days = data.salesByDay ?? []
  const products = data.topProducts ?? []
  const hours = data.salesByHour ?? []

  const totalRevenue = days.reduce((sum, d) => sum + d.totalSales, 0)
  const totalTx = days.reduce((sum, d) => sum + d.transactionCount, 0)
  const avgTicket = data.ticketData?.averageTicketValue ?? (totalTx ? totalRevenue / totalTx : 0)
  const top = bestDay(days)
  const low = worstDay(days)
  const peak = hours.length
    ? hours.reduce((p, h) => (h.totalSales > p.totalSales ? h : p))
    : null

  const insights: SalesInsight[] = [
    {
      label: "Facturación del período",
      value: money(totalRevenue),
      detail: `${totalTx.toLocaleString("es-AR")} tickets`,
      tone: "positive",
    },
    {
      label: "Ticket promedio",
      value: money(avgTicket),
      detail: "Por transacción",
      tone: "neutral",
    },
  ]

  if (top) {
    insights.push({
      label: "Mejor día",
      value: WEEKDAY_ES[top.dayOfWeek] ?? top.dayOfWeek,
      detail: money(top.totalSales),
      tone: "positive",
    })
  }
  if (low) {
    insights.push({
      label: "Día más flojo",
      value: WEEKDAY_ES[low.dayOfWeek] ?? low.dayOfWeek,
      detail: money(low.totalSales),
      tone: "warning",
    })
  }
  if (peak) {
    insights.push({
      label: "Hora pico",
      value: peak.label,
      detail: `${peak.transactionCount} tickets`,
      tone: "neutral",
    })
  }
  if (products.length) {
    insights.push({
      label: "Producto estrella",
      value: products[0].productName,
      detail: `${products[0].quantitySold} unidades`,
      tone: "positive",
    })
  }

  return insights
}
