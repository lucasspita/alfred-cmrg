// ============================================
// ALFRED MARKETING INTELLIGENCE ENGINE
// Pure functions: marketing event calendar, campaign templates, content
// suggestions and the weekly marketing plan generator for Café Martínez
// Río Gallegos. No side effects, no storage, no network.
// ============================================

import {
  type Campaign,
  type CampaignCategory,
  type CampaignTemplate,
  type ContentIdea,
  type ContentType,
  type MarketingEvent,
  type MarketingSuggestion,
  type WeeklyMarketingPlan,
} from "./types/marketing-planner"
import { isPublicPaydayDate, isRetireePaydayDate, dayOfMonth } from "./alfred-demand-intelligence"

// ---- Date helpers (locale-safe) ----

function parseISO(iso: string): Date {
  return new Date(iso + "T00:00:00")
}
function toISO(d: Date): string {
  return d.toISOString().slice(0, 10)
}
function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}
function addDays(iso: string, days: number): string {
  const d = parseISO(iso)
  d.setDate(d.getDate() + days)
  return toISO(d)
}
export function mondayOf(iso: string): string {
  const d = parseISO(iso)
  const dow = d.getDay()
  const offset = dow === 0 ? -6 : 1 - dow
  d.setDate(d.getDate() + offset)
  return toISO(d)
}

const MONTHS_ES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
]
const WEEKDAYS_ES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]

export function formatDayMonth(iso: string): string {
  const d = parseISO(iso)
  return `${d.getDate()} ${MONTHS_ES[d.getMonth()].slice(0, 3)}`
}
export function weekdayName(iso: string): string {
  return WEEKDAYS_ES[parseISO(iso).getDay()]
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

let _idc = 0
function mid(prefix = "mk"): string {
  _idc += 1
  return `${prefix}_${Date.now().toString(36)}_${_idc}`
}

// ============================================
// MARKETING EVENT CALENDAR (2026)
// Holidays, commercial dates, school holidays, long weekends, football,
// local Río Gallegos events. Paydays are derived dynamically.
// ============================================

const FIXED_EVENTS: MarketingEvent[] = [
  { date: "2026-01-01", title: "Año Nuevo", type: "holiday", note: "Arranque de año. Mensaje de comunidad y agradecimiento." },
  { date: "2026-02-14", title: "San Valentín", type: "commercial_date", note: "Promoción de meriendas para dos y combos románticos." },
  { date: "2026-02-16", end_date: "2026-02-17", title: "Carnaval", type: "long_weekend", note: "Fin de semana largo: turismo y familias. Reforzar contenido de tardes." },
  { date: "2026-03-24", title: "Día de la Memoria", type: "holiday", note: "Feriado nacional. Comunicación sobria, sin promociones agresivas." },
  { date: "2026-04-02", title: "Día del Veterano (Malvinas)", type: "holiday", note: "Fuerte connotación local en Río Gallegos. Mensaje de respeto y comunidad." },
  { date: "2026-04-03", title: "Viernes Santo", type: "long_weekend", note: "Semana Santa: promociones de chocolate caliente, café y pascua." },
  { date: "2026-05-01", title: "Día del Trabajador", type: "holiday", note: "Feriado. Demanda baja por la mañana, contenido de descanso y café." },
  { date: "2026-05-25", title: "Revolución de Mayo", type: "holiday", note: "Feriado patrio: chocolate caliente, churros y pastelería criolla." },
  { date: "2026-06-20", title: "Día de la Bandera", type: "holiday", note: "Afluencia familiar de mediodía. Promo desayuno/merienda familiar." },
  { date: "2026-06-21", title: "Día del Padre", type: "commercial_date", note: "Alta venta de desayunos para regalo. Combo Día del Padre y café en grano." },
  { date: "2026-07-09", title: "Día de la Independencia", type: "holiday", note: "Feriado patrio. Picos de mediodía y merienda." },
  { date: "2026-07-11", end_date: "2026-07-25", title: "Vacaciones de invierno", type: "school_holiday", note: "Receso escolar: familias y niños. Actividades infantiles y meriendas." },
  { date: "2026-07-20", title: "Día del Amigo", type: "commercial_date", note: "Una de las fechas más fuertes del año. Reservas de grupos, reforzar dotación y contenido anticipado." },
  { date: "2026-08-16", title: "Día del Niño", type: "commercial_date", note: "Familias con niños: promociones de meriendas, postres y actividades." },
  { date: "2026-08-17", title: "Paso a la Inmortalidad de San Martín", type: "long_weekend", note: "Fin de semana largo probable. Contenido familiar." },
  { date: "2026-09-21", title: "Día del Estudiante / Primavera", type: "commercial_date", note: "Jóvenes y grupos. Contenido fresco y al aire libre si el clima acompaña." },
  { date: "2026-10-12", title: "Día del Respeto a la Diversidad Cultural", type: "long_weekend", note: "Fin de semana largo. Turismo y familias." },
  { date: "2026-10-18", title: "Día de la Madre", type: "commercial_date", note: "Pico comercial del año junto a Día del Amigo. Combos de regalo y reservas." },
  { date: "2026-12-08", title: "Inmaculada Concepción", type: "holiday", note: "Inicio de temporada navideña. Campañas de fin de año." },
  { date: "2026-12-25", title: "Navidad", type: "holiday", note: "Apertura especial. Coordinar contenido festivo con anticipación." },
  // Football (Argentina national team — illustrative 2026 World Cup window)
  { date: "2026-06-11", end_date: "2026-07-19", title: "Mundial FIFA 2026", type: "football_event", note: "Ventana del Mundial: combos para ver los partidos, contenido por cada partido de Argentina." },
  // Local Río Gallegos
  { date: "2026-12-19", title: "Aniversario de Río Gallegos", type: "local_event", note: "Fecha local clave. Contenido de orgullo regional y promociones comunitarias." },
]

/** Seasonal events for a Southern-hemisphere / Patagonia year (recurring per month). */
function seasonForMonth(month0: number): { season: string; note: string } {
  if (month0 >= 5 && month0 <= 7) return { season: "Invierno", note: "Invierno patagónico: café caliente, chocolate, meriendas. Frío favorece el salón." }
  if (month0 >= 8 && month0 <= 10) return { season: "Primavera", note: "Primavera: más tránsito, nuevas promociones de temporada." }
  if (month0 === 11 || month0 <= 1) return { season: "Verano", note: "Verano: turismo, bebidas frías y heladas. Carta fría." }
  return { season: "Otoño", note: "Otoño: fidelización y café de especialidad." }
}

/**
 * Return all marketing events within [startISO, endISO], including derived
 * payday windows and the seasonal marker for the range.
 */
export function marketingEventsInRange(startISO: string, endISO: string): MarketingEvent[] {
  const events: MarketingEvent[] = FIXED_EVENTS.filter(
    (e) => (e.end_date ?? e.date) >= startISO && e.date <= endISO,
  ).map((e) => ({ ...e }))

  // Derived payday windows, scanned day by day.
  let cur = startISO
  let lastPublic = false
  let lastRetiree = false
  while (cur <= endISO) {
    const pub = isPublicPaydayDate(cur)
    const ret = isRetireePaydayDate(cur)
    if (pub && !lastPublic) {
      events.push({
        date: cur,
        title: "Semana de cobro de empleados públicos",
        type: "public_payday",
        note: `Día ${dayOfMonth(cur)}: mayor poder de compra y afluencia. Empujar promociones y combos.`,
      })
    }
    if (ret && !lastRetiree) {
      events.push({
        date: cur,
        title: "Semana de cobro de jubilados",
        type: "retiree_payday",
        note: `Día ${dayOfMonth(cur)}: pico de clientes mayores al mediodía. Promo merienda y café clásico.`,
      })
    }
    lastPublic = pub
    lastRetiree = ret
    cur = addDays(cur, 1)
  }

  return events.sort((a, b) => a.date.localeCompare(b.date))
}

/** Events that fall on a specific day (including multi-day ranges that cover it). */
export function eventsOnDate(iso: string): MarketingEvent[] {
  const fixed = FIXED_EVENTS.filter((e) => iso >= e.date && iso <= (e.end_date ?? e.date))
  const derived: MarketingEvent[] = []
  if (isPublicPaydayDate(iso)) derived.push({ date: iso, title: "Cobro público", type: "public_payday", note: "Semana de cobro de empleados públicos." })
  if (isRetireePaydayDate(iso)) derived.push({ date: iso, title: "Cobro jubilados", type: "retiree_payday", note: "Semana de cobro de jubilados." })
  return [...fixed, ...derived]
}

// ============================================
// CAMPAIGN TEMPLATES
// ============================================

export const CAMPAIGN_TEMPLATES: CampaignTemplate[] = [
  {
    id: "tpl_sunday_stickers",
    name: "Domingo de figuritas / intercambio",
    description: "Evento dominical de intercambio de figuritas y cartas para familias y niños. Convierte el domingo en día de comunidad.",
    category: "family_events",
    objective: "event_attendance",
    duration_days: 1,
    audience: "Familias con niños del barrio",
    asset_categories: ["family_events", "kids_activities"],
    trigger: "Domingos, especialmente durante vacaciones escolares o lanzamiento de álbumes.",
    content_blueprints: [
      { title: "Anuncio domingo de figuritas", content_type: "post", objective: "event_attendance", caption_draft: "Este domingo, traé tus figuritas repetidas a Café Martínez. Merienda + intercambio en familia.", visual_notes: "Mesa con figuritas, chocolatada y medialunas. Ambiente cálido." },
      { title: "Recordatorio en historia", content_type: "story", objective: "event_attendance", caption_draft: "¡Hoy es el día! Te esperamos para el intercambio.", visual_notes: "Boomerang de niños intercambiando." },
    ],
  },
  {
    id: "tpl_weekend_merienda",
    name: "Promo merienda de fin de semana",
    description: "Combo de merienda para sábados y domingos a la tarde, el horario de mayor afluencia familiar.",
    category: "merienda",
    objective: "sales",
    duration_days: 2,
    audience: "Familias y parejas, tarde de fin de semana",
    asset_categories: ["merienda", "pastries"],
    trigger: "Cada fin de semana; reforzar en fines de semana largos.",
    content_blueprints: [
      { title: "Combo merienda finde", content_type: "promotion", objective: "sales", caption_draft: "Sábado y domingo: café + tostado + budín a precio especial. La merienda perfecta.", visual_notes: "Mesa de merienda completa, luz cálida de tarde." },
      { title: "Reel merienda", content_type: "reel", objective: "engagement", caption_draft: "El finde se disfruta con merienda en Café Martínez.", visual_notes: "Reel corto sirviendo café y cortando budín." },
    ],
  },
  {
    id: "tpl_coffee_subscription",
    name: "Suscripción de café en grano",
    description: "Programa de suscripción mensual de café en grano con descuento para clientes fieles.",
    category: "coffee_beans",
    objective: "loyalty",
    duration_days: 30,
    audience: "Clientes habituales y amantes del café de especialidad",
    asset_categories: ["coffee_beans", "coffee"],
    trigger: "Lanzamiento o relanzamiento mensual; ideal en semana de cobro.",
    content_blueprints: [
      { title: "Lanzamiento suscripción de café", content_type: "campaign", objective: "loyalty", caption_draft: "Tu café recién tostado, todos los meses en casa. Sumate a la suscripción Café Martínez.", visual_notes: "Bolsa de granos, scoop, primer plano de granos." },
      { title: "Beneficios de la suscripción", content_type: "post", objective: "awareness", caption_draft: "Descuento, frescura y prioridad. Así funciona la suscripción.", visual_notes: "Infografía simple con 3 beneficios." },
    ],
  },
  {
    id: "tpl_corporate_breakfast",
    name: "Cajas de desayuno corporativo",
    description: "Desayunos y coffee breaks para oficinas y eventos corporativos de Río Gallegos.",
    category: "corporate_catering",
    objective: "sales",
    duration_days: 14,
    audience: "Empresas, oficinas públicas y privadas",
    asset_categories: ["corporate_catering", "breakfast"],
    trigger: "Días hábiles; reforzar a inicio de mes y semana de cobro público.",
    content_blueprints: [
      { title: "Desayunos para tu oficina", content_type: "promotion", objective: "sales", caption_draft: "Sorprendé a tu equipo: cajas de desayuno Café Martínez para la oficina. Pedidos con 24h de anticipación.", visual_notes: "Caja de desayuno corporativa prolija sobre escritorio." },
    ],
  },
  {
    id: "tpl_holiday",
    name: "Campaña de feriado",
    description: "Campaña temática para un feriado nacional con promoción y contenido alusivo.",
    category: "special_dates",
    objective: "sales",
    duration_days: 3,
    audience: "Público general y familias",
    asset_categories: ["holidays", "seasonal_drinks"],
    trigger: "Antes y durante feriados nacionales.",
    content_blueprints: [
      { title: "Saludo y promo de feriado", content_type: "post", objective: "awareness", caption_draft: "En este feriado, te esperamos con el mejor café. [Promo del día].", visual_notes: "Imagen festiva acorde a la fecha." },
    ],
  },
  {
    id: "tpl_rainy_day",
    name: "Campaña de día de lluvia",
    description: "Activación rápida para días de lluvia/frío: empujar delivery y bebidas calientes.",
    category: "delivery",
    objective: "sales",
    duration_days: 1,
    audience: "Clientes que prefieren quedarse en casa",
    asset_categories: ["delivery", "seasonal_drinks"],
    trigger: "Días de lluvia o frío extremo en Río Gallegos.",
    content_blueprints: [
      { title: "Día de lluvia = delivery", content_type: "story", objective: "sales", caption_draft: "¿Llueve? Te llevamos el café calentito a casa. Pedí por delivery.", visual_notes: "Ventana con gotas de lluvia y taza humeante." },
    ],
  },
  {
    id: "tpl_family_breakfast",
    name: "Campaña de desayuno familiar",
    description: "Promociona el desayuno familiar de fin de semana, especialmente los domingos.",
    category: "family_events",
    objective: "sales",
    duration_days: 2,
    audience: "Familias, domingos a la mañana",
    asset_categories: ["breakfast", "family_events"],
    trigger: "Fines de semana, domingos como día familiar.",
    content_blueprints: [
      { title: "Domingo de desayuno en familia", content_type: "promotion", objective: "sales", caption_draft: "El domingo es para disfrutar en familia. Desayuno completo Café Martínez.", visual_notes: "Mesa familiar con desayuno abundante, niños incluidos." },
    ],
  },
  {
    id: "tpl_football_combo",
    name: "Combo partido de fútbol",
    description: "Combo especial para ver los partidos de Argentina durante eventos de fútbol.",
    category: "football_events",
    objective: "sales",
    duration_days: 1,
    audience: "Hinchas y grupos de amigos",
    asset_categories: ["football_events", "takeaway"],
    trigger: "Días de partido de la selección / Mundial.",
    content_blueprints: [
      { title: "Combo para ver el partido", content_type: "promotion", objective: "sales", caption_draft: "¡Vamos Argentina! Combo café + tostado para ver el partido. Para llevar o en el salón.", visual_notes: "Café y tostado con detalles celeste y blanco." },
      { title: "Reel previa del partido", content_type: "reel", objective: "engagement", caption_draft: "La previa se vive en Café Martínez.", visual_notes: "Reel con ambiente de hinchada." },
    ],
  },
  {
    id: "tpl_winter",
    name: "Campaña de invierno",
    description: "Campaña estacional de invierno destacando bebidas calientes y meriendas reconfortantes.",
    category: "seasonal_drinks",
    objective: "sales",
    duration_days: 21,
    audience: "Público general en temporada fría",
    asset_categories: ["seasonal_drinks", "coffee"],
    trigger: "Junio a agosto (invierno patagónico).",
    content_blueprints: [
      { title: "Sabores de invierno", content_type: "campaign", objective: "sales", caption_draft: "Llegó el invierno: submarino, café con especias y chocolate caliente para entrar en calor.", visual_notes: "Taza humeante, manta tejida, luces cálidas." },
      { title: "Reel bebida de invierno", content_type: "reel", objective: "engagement", caption_draft: "El ritual de invierno en Café Martínez.", visual_notes: "Reel preparando chocolate caliente." },
    ],
  },
  {
    id: "tpl_dia_del_amigo",
    name: "Campaña Día del Amigo",
    description: "Campaña de alta demanda para el 20 de julio: grupos, reservas y combos para compartir.",
    category: "special_dates",
    objective: "sales",
    duration_days: 7,
    audience: "Grupos de amigos, reservas anticipadas",
    asset_categories: ["merienda", "family_events"],
    trigger: "Semana previa al 20 de julio (Día del Amigo).",
    content_blueprints: [
      { title: "Reservá tu mesa Día del Amigo", content_type: "campaign", objective: "event_attendance", caption_draft: "El Día del Amigo se festeja en Café Martínez. Reservá tu mesa, los lugares vuelan.", visual_notes: "Grupo de amigos brindando con café y postres." },
      { title: "Combo amigos para compartir", content_type: "promotion", objective: "sales", caption_draft: "Combo para 4: café + picada dulce. Ideal para festejar la amistad.", visual_notes: "Mesa con varios cafés y tabla dulce." },
      { title: "Cuenta regresiva Día del Amigo", content_type: "story", objective: "engagement", caption_draft: "Faltan pocos días. ¿Ya reservaste?", visual_notes: "Sticker de cuenta regresiva." },
    ],
  },
]

export function getTemplate(id: string): CampaignTemplate | undefined {
  return CAMPAIGN_TEMPLATES.find((t) => t.id === id)
}

// ============================================
// WEEKLY MARKETING PLAN
// 3 content ideas + 1 promotion + 1 community/event + 1 product push.
// ============================================

const SEASON_PRODUCT_PUSH: Record<string, { title: string; category: CampaignCategory; rationale: string }> = {
  Invierno: { title: "Empujar bebidas calientes de invierno", category: "seasonal_drinks", rationale: "El frío patagónico dispara el consumo de chocolate caliente y submarinos." },
  Primavera: { title: "Empujar café de especialidad y meriendas al aire libre", category: "coffee_beans", rationale: "La primavera invita a nuevas promociones y mayor tránsito." },
  Verano: { title: "Empujar bebidas frías y heladas", category: "seasonal_drinks", rationale: "El verano y el turismo aumentan la demanda de frío." },
  Otoño: { title: "Empujar café en grano y fidelización", category: "coffee_beans", rationale: "El otoño es ideal para fidelizar con café de especialidad." },
}

function suggestionFromEvent(ev: MarketingEvent): MarketingSuggestion | null {
  const base = {
    id: mid("sug"),
    suggested_date: ev.date,
    priority: "high" as const,
  }
  switch (ev.type) {
    case "holiday":
      return { ...base, title: `Contenido para ${ev.title}`, rationale: ev.note, content_type: "post", objective: "awareness", category: "special_dates", kind: "content" }
    case "commercial_date":
      return { ...base, title: `Campaña: ${ev.title}`, rationale: ev.note, content_type: "campaign", objective: "sales", category: "special_dates", kind: "promotion" }
    case "public_payday":
    case "retiree_payday":
      return { ...base, title: `Promoción de ${ev.type === "public_payday" ? "cobro público" : "cobro jubilados"}`, rationale: ev.note, content_type: "promotion", objective: "sales", category: ev.type === "retiree_payday" ? "merienda" : "breakfast", kind: "promotion", priority: "medium" }
    case "school_holiday":
      return { ...base, title: "Actividades para vacaciones de invierno", rationale: ev.note, content_type: "event", objective: "event_attendance", category: "kids_activities", kind: "community" }
    case "long_weekend":
      return { ...base, title: `Oferta de fin de semana largo (${ev.title})`, rationale: ev.note, content_type: "promotion", objective: "sales", category: "family_events", kind: "promotion" }
    case "football_event":
      return { ...base, title: "Combo para ver el partido", rationale: ev.note, content_type: "promotion", objective: "sales", category: "football_events", kind: "promotion" }
    case "local_event":
      return { ...base, title: `Contenido de comunidad: ${ev.title}`, rationale: ev.note, content_type: "post", objective: "engagement", category: "local_community", kind: "community" }
    default:
      return null
  }
}

/**
 * Generate Alfred's weekly marketing plan for the week containing anchorISO.
 * Always returns 3 content ideas, 1 promotion, 1 community/event, 1 product push.
 */
export function generateWeeklyPlan(anchorISO = todayISO()): WeeklyMarketingPlan {
  const weekStart = mondayOf(anchorISO)
  const weekEnd = addDays(weekStart, 6)
  const events = marketingEventsInRange(weekStart, weekEnd)
  const month0 = parseISO(weekStart).getMonth()
  const season = seasonForMonth(month0)

  const eventSuggestions = events.map(suggestionFromEvent).filter((s): s is MarketingSuggestion => s !== null)

  const promotions = eventSuggestions.filter((s) => s.kind === "promotion")
  const community = eventSuggestions.filter((s) => s.kind === "community")
  const content = eventSuggestions.filter((s) => s.kind === "content")

  // Sunday family opportunity (always relevant in Río Gallegos).
  const sundayISO = addDays(weekStart, 6)
  const sundayContent: MarketingSuggestion = {
    id: mid("sug"),
    title: "Domingo familiar en Café Martínez",
    rationale: "Los domingos son la gran oportunidad familiar: desayunos y meriendas para compartir.",
    content_type: "post",
    objective: "sales",
    category: "family_events",
    suggested_date: sundayISO,
    priority: "medium",
    kind: "content",
  }

  // Evergreen content fillers to always reach 3 ideas.
  const fillerContent: MarketingSuggestion[] = [
    { id: mid("sug"), title: "Detrás de escena: nuestro café", rationale: "El contenido de proceso genera confianza y engagement durante semanas tranquilas.", content_type: "reel", objective: "engagement", category: "coffee_beans", priority: "low", kind: "content" },
    { id: mid("sug"), title: "Recomendación de la semana", rationale: "Destacar un producto estrella mantiene la marca presente y empuja ventas.", content_type: "post", objective: "sales", category: "merienda", priority: "low", kind: "content" },
    { id: mid("sug"), title: "Historia: el barista del día", rationale: "Mostrar al equipo humaniza la marca y fideliza a la comunidad local.", content_type: "story", objective: "loyalty", category: "local_community", priority: "low", kind: "content" },
  ]

  const contentIdeas = [...content, sundayContent, ...fillerContent].slice(0, 3)

  const promotion =
    promotions[0] ?? {
      id: mid("sug"),
      title: "Promoción de merienda de media semana",
      rationale: "Sin fechas comerciales esta semana: una promo de merienda dinamiza los días lentos.",
      content_type: "promotion",
      objective: "sales",
      category: "merienda",
      priority: "medium",
      kind: "promotion",
    } as MarketingSuggestion

  const communityIdea =
    community[0] ?? {
      id: mid("sug"),
      title: "Iniciativa de comunidad local",
      rationale: "Una acción comunitaria (vecinos, escuelas o clubes de Río Gallegos) fortalece el arraigo de la marca.",
      content_type: "event",
      objective: "engagement",
      category: "local_community",
      priority: "low",
      kind: "community",
    } as MarketingSuggestion

  const push = SEASON_PRODUCT_PUSH[season.season]
  const productPush: MarketingSuggestion = {
    id: mid("sug"),
    title: push.title,
    rationale: push.rationale,
    content_type: "campaign",
    objective: "sales",
    category: push.category,
    priority: "medium",
    kind: "product_push",
  }

  const suggestions = [...contentIdeas, promotion, communityIdea, productPush]

  const headline = events.length
    ? `Semana con ${events.length} evento(s) relevante(s) — ${season.season.toLowerCase()} en Río Gallegos.`
    : `Semana sin fechas especiales — foco en contenido de marca y temporada (${season.season.toLowerCase()}).`

  return {
    week_start: weekStart,
    week_end: weekEnd,
    headline,
    suggestions,
    context_events: events,
  }
}

// ============================================
// PROACTIVE SUGGESTIONS (board-level)
// Suggests actions for slow days, holidays, paydays, weekends, families,
// bundles and community — considering existing planned content to avoid dupes.
// ============================================

export function buildMarketingSuggestions(
  existing: ContentIdea[],
  anchorISO = todayISO(),
  horizonDays = 21,
): MarketingSuggestion[] {
  const endISO = addDays(anchorISO, horizonDays)
  const events = marketingEventsInRange(anchorISO, endISO)
  const out: MarketingSuggestion[] = []

  for (const ev of events) {
    const s = suggestionFromEvent(ev)
    if (s) out.push(s)
  }

  // Product bundle suggestion (always useful).
  out.push({
    id: mid("sug"),
    title: "Combo desayuno + café en grano para llevar",
    rationale: "Los combos aumentan el ticket promedio y mueven el café en grano. Empujalo en semana de cobro.",
    content_type: "promotion",
    objective: "sales",
    category: "breakfast",
    priority: "medium",
    kind: "product_push",
  })

  // De-duplicate against already-planned titles (loose match).
  const planned = new Set(existing.map((c) => c.title.trim().toLowerCase()))
  const deduped = out.filter((s) => !planned.has(s.title.trim().toLowerCase()))

  // Sort by priority then date.
  const rank = { high: 0, medium: 1, low: 2 }
  return deduped.sort((a, b) => {
    if (rank[a.priority] !== rank[b.priority]) return rank[a.priority] - rank[b.priority]
    return (a.suggested_date ?? "9999").localeCompare(b.suggested_date ?? "9999")
  })
}

// ============================================
// CONTENT IDEA / CAMPAIGN FACTORIES
// ============================================

/** Build a ContentIdea draft from an Alfred suggestion (caller adds id/timestamps via store). */
export function contentDraftFromSuggestion(s: MarketingSuggestion): Omit<ContentIdea, "id" | "created_at" | "updated_at"> {
  return {
    title: s.title,
    content_type: s.content_type,
    objective: s.objective,
    target_audience: "",
    suggested_date: s.suggested_date ?? null,
    caption_draft: "",
    visual_notes: s.rationale,
    recommended_asset_ids: [],
    status: "idea",
    priority: s.priority,
    related_product: "",
    category: s.category,
  }
}

/** Instantiate a campaign + its seeded content drafts from a template. */
export function instantiateTemplate(
  tpl: CampaignTemplate,
  startISO = todayISO(),
): {
  campaign: Omit<Campaign, "id" | "created_at" | "updated_at">
  content: Omit<ContentIdea, "id" | "created_at" | "updated_at">[]
} {
  const endISO = addDays(startISO, Math.max(0, tpl.duration_days - 1))
  return {
    campaign: {
      name: tpl.name,
      description: tpl.description,
      category: tpl.category,
      objective: tpl.objective,
      status: "planned",
      start_date: startISO,
      end_date: endISO,
      audience: tpl.audience,
      asset_ids: [],
      template_id: tpl.id,
    },
    content: tpl.content_blueprints.map((b) => ({
      title: b.title,
      content_type: b.content_type,
      objective: b.objective,
      target_audience: tpl.audience,
      suggested_date: startISO,
      caption_draft: b.caption_draft,
      visual_notes: b.visual_notes,
      recommended_asset_ids: [],
      status: "idea" as const,
      priority: "medium" as const,
      related_product: "",
      category: tpl.category,
    })),
  }
}

export { cap }
