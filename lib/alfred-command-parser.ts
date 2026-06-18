// ============================================
// ALFRED COMMAND PARSER
// Rule-based natural-language understanding (Spanish + English) that turns
// free text from Lucas into a structured ParsedCommand. Deterministic and
// dependency-free so it runs instantly client-side. No external NLP API.
// ============================================

import type {
  CommandIntent,
  ParsedCommand,
  ReminderRecurrence,
} from "./types/command-center"
import type { TaskArea, TaskPriority, TaskRecurrence } from "./types/executive-task"

// ---- Date helpers ----

function iso(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base)
  d.setDate(d.getDate() + days)
  return d
}

const WEEKDAYS: Record<string, number> = {
  // English
  sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6,
  // Spanish
  domingo: 0, lunes: 1, martes: 2, miércoles: 3, miercoles: 3, jueves: 4, viernes: 5, sábado: 6, sabado: 6,
}

const MONTHS: Record<string, number> = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5, july: 6, august: 7,
  september: 8, october: 9, november: 10, december: 11,
  enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5, julio: 6, agosto: 7,
  septiembre: 8, setiembre: 8, octubre: 9, noviembre: 10, diciembre: 11,
}

/** Find the next date matching a target weekday, optionally forcing "next week". */
function nextWeekday(base: Date, target: number, forceNextWeek: boolean): Date {
  const result = new Date(base)
  const current = result.getDay()
  let delta = (target - current + 7) % 7
  if (delta === 0) delta = 7 // always look forward, not today
  if (forceNextWeek && delta < 7) {
    // ensure it lands in the following week
    const candidate = addDays(result, delta)
    const baseWeek = weekNumber(base)
    if (weekNumber(candidate) === baseWeek) return addDays(candidate, 7)
    return candidate
  }
  return addDays(result, delta)
}

function weekNumber(d: Date): number {
  const onejan = new Date(d.getFullYear(), 0, 1)
  return Math.ceil(((d.getTime() - onejan.getTime()) / 86400000 + onejan.getDay() + 1) / 7)
}

// ---- Time extraction ----

interface TimeMatch {
  time: string
  rest: string
}

function extractTime(text: string): TimeMatch {
  let time = ""
  let rest = text

  // 24h or HH:mm  (e.g. "15:00", "9:30")
  const colon = text.match(/\b(\d{1,2}):(\d{2})\b/)
  // 12h with am/pm (e.g. "10 am", "3pm", "10:30 pm")
  const ampm = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)\b/i)
  // Spanish "a las 10", "a las 15hs", "10hs", "a las 9:30"
  const spanish =
    text.match(/\ba\s+las?\s+(\d{1,2})(?::(\d{2}))?\s*(?:hs?|horas?)?\b/i) ||
    text.match(/\b(\d{1,2})(?::(\d{2}))?\s*(?:hs?|horas?)\b/i)

  if (ampm) {
    let h = parseInt(ampm[1], 10)
    const m = ampm[2] ? parseInt(ampm[2], 10) : 0
    const mer = ampm[3].toLowerCase()
    if (mer.startsWith("p") && h < 12) h += 12
    if (mer.startsWith("a") && h === 12) h = 0
    time = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
    rest = text.replace(ampm[0], " ")
  } else if (colon) {
    const h = parseInt(colon[1], 10)
    const m = parseInt(colon[2], 10)
    if (h <= 23 && m <= 59) {
      time = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
      rest = text.replace(colon[0], " ")
    }
  } else if (spanish) {
    const h = parseInt(spanish[1], 10)
    const m = spanish[2] ? parseInt(spanish[2], 10) : 0
    if (h <= 23) {
      time = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
      rest = text.replace(spanish[0], " ")
    }
  }

  return { time, rest }
}

// ---- Date extraction ----

interface DateMatch {
  date: string | null
  rest: string
  mentionedNextWeek: boolean
}

function extractDate(text: string, ref: Date): DateMatch {
  const lower = text.toLowerCase()
  let date: string | null = null
  let rest = text
  const mentionedNextWeek = /\bnext week\b|\bla\s+semana\s+que\s+viene\b|\bsemana\s+próxima\b|\bsemana\s+proxima\b|\bla\s+próxima\s+semana\b/i.test(lower)

  // Relative keywords
  if (/\b(today|hoy)\b/i.test(lower)) {
    date = iso(ref)
    rest = text.replace(/\b(today|hoy)\b/i, " ")
  } else if (/\b(tomorrow|mañana|manana)\b/i.test(lower)) {
    date = iso(addDays(ref, 1))
    rest = text.replace(/\b(tomorrow|mañana|manana)\b/i, " ")
  } else if (/\b(day after tomorrow|pasado\s+mañana|pasado\s+manana)\b/i.test(lower)) {
    date = iso(addDays(ref, 2))
    rest = text.replace(/\b(day after tomorrow|pasado\s+mañana|pasado\s+manana)\b/i, " ")
  }

  // Explicit dd/mm or dd-mm
  if (!date) {
    const dm = lower.match(/\b(\d{1,2})[/\-](\d{1,2})(?:[/\-](\d{2,4}))?\b/)
    if (dm) {
      const day = parseInt(dm[1], 10)
      const mon = parseInt(dm[2], 10) - 1
      let year = dm[3] ? parseInt(dm[3], 10) : ref.getFullYear()
      if (year < 100) year += 2000
      if (day <= 31 && mon >= 0 && mon <= 11) {
        date = iso(new Date(year, mon, day))
        rest = text.replace(dm[0], " ")
      }
    }
  }

  // "12 de marzo" / "march 12"
  if (!date) {
    const esMonth = lower.match(/\b(\d{1,2})\s+de\s+([a-záéíóú]+)\b/i)
    const enMonth = lower.match(/\b([a-z]+)\s+(\d{1,2})\b/i)
    if (esMonth && MONTHS[esMonth[2]] !== undefined) {
      const day = parseInt(esMonth[1], 10)
      const mon = MONTHS[esMonth[2]]
      let year = ref.getFullYear()
      if (mon < ref.getMonth() || (mon === ref.getMonth() && day < ref.getDate())) year += 1
      date = iso(new Date(year, mon, day))
      rest = text.replace(esMonth[0], " ")
    } else if (enMonth && MONTHS[enMonth[1]] !== undefined) {
      const mon = MONTHS[enMonth[1]]
      const day = parseInt(enMonth[2], 10)
      let year = ref.getFullYear()
      if (mon < ref.getMonth() || (mon === ref.getMonth() && day < ref.getDate())) year += 1
      date = iso(new Date(year, mon, day))
      rest = text.replace(enMonth[0], " ")
    }
  }

  // Weekday names ("on Thursday", "el jueves", "next Monday")
  if (!date) {
    for (const [name, idx] of Object.entries(WEEKDAYS)) {
      const re = new RegExp(`\\b${name}\\b`, "i")
      if (re.test(lower)) {
        date = iso(nextWeekday(ref, idx, mentionedNextWeek))
        rest = text.replace(re, " ")
        break
      }
    }
  }

  // "next week" with no specific day -> next Monday
  if (!date && mentionedNextWeek) {
    date = iso(nextWeekday(ref, 1, true))
  }

  return { date, rest, mentionedNextWeek }
}

// ---- Recurrence extraction ----

function extractRecurrence(text: string): { recurrence: ReminderRecurrence; interval_days?: number; rest: string } {
  const lower = text.toLowerCase()
  if (/\b(every day|daily|todos los días|todos los dias|cada día|cada dia|diariamente)\b/i.test(lower)) {
    return { recurrence: "daily", rest: text.replace(/\b(every day|daily|todos los días|todos los dias|cada día|cada dia|diariamente)\b/i, " ") }
  }
  if (/\b(every week|weekly|cada semana|semanalmente|todas las semanas)\b/i.test(lower)) {
    return { recurrence: "weekly", rest: text.replace(/\b(every week|weekly|cada semana|semanalmente|todas las semanas)\b/i, " ") }
  }
  if (/\b(every month|monthly|cada mes|mensualmente|todos los meses)\b/i.test(lower)) {
    return { recurrence: "monthly", rest: text.replace(/\b(every month|monthly|cada mes|mensualmente|todos los meses)\b/i, " ") }
  }
  const everyN = lower.match(/\bevery\s+(\d{1,3})\s+days?\b|\bcada\s+(\d{1,3})\s+d[ií]as?\b/i)
  if (everyN) {
    const n = parseInt(everyN[1] || everyN[2], 10)
    return { recurrence: "custom", interval_days: n, rest: text.replace(everyN[0], " ") }
  }
  return { recurrence: "once", rest: text }
}

// ---- Intent classification ----

interface IntentRule {
  intent: CommandIntent
  /** Patterns that strongly signal this intent. */
  patterns: RegExp[]
  /** Confidence when matched. */
  confidence: number
}

const INTENT_RULES: IntentRule[] = [
  {
    intent: "complete_task",
    confidence: 0.93,
    patterns: [
      /\bmark\b.*\bas\s+(done|complete[d]?|finished)\b/i,
      /\b(complete|finish)\s+(?:the\s+)?task\b/i,
      /\bmarc(?:a|á)\b.*\bcomo\s+(hecha|hecho|completad[ao]|list[ao]|termin[ao]d[ao])\b/i,
      /\bcomo\s+(hecha|hecho|completad[ao]|list[ao]|termin[ao]d[ao])\b/i,
      /\b(complet(?:á|ar)|finaliz(?:á|ar))\s+(?:la\s+)?tarea\b/i,
      /\bya\s+(hice|termin[ée]|complet[ée])\b/i,
      /\bdar\s+por\s+(hecha|completada|terminada)\b/i,
      /\btask\s+done\b/i,
    ],
  },
  {
    intent: "assign_task",
    confidence: 0.93,
    patterns: [
      /\bassign\b[\s\S]*\bto\b/i,
      // Accented verbs: avoid a \b right after the accent (fails in ASCII mode).
      /\b(?:re)?asign(?:a|á|o|ar)[\s\S]*\s(?:a|al)\s/i,
      /\bdale\b[\s\S]*\s(?:a|al)\s/i,
      /\bque\s+[A-ZÁÉÍÓÚ]\w+\s+(?:se\s+encargue|haga)/i,
    ],
  },
  {
    intent: "task",
    confidence: 0.95,
    patterns: [
      /^\s*crear?\s+(?:una\s+)?tarea\b/i,
      /^\s*nueva\s+tarea\b/i,
      /^\s*tarea\s+urgente\b/i,
      /^\s*tarea\s*:/i,
      /^\s*create\s+(?:a\s+)?task\b/i,
      /^\s*new\s+task\b/i,
      /^\s*add\s+(?:a\s+)?task\b/i,
    ],
  },
  {
    intent: "marketing_idea",
    confidence: 0.95,
    patterns: [
      /\bmarketing idea\b/i,
      /\bidea de marketing\b/i,
      /\bidea de contenido\b/i,
      /\bcontent idea\b/i,
      /\bcampaign idea\b/i,
      /\bidea de campa[ñn]a\b/i,
      /\bpromo(?:ción|cion)?\s+idea\b/i,
    ],
  },
  {
    intent: "weekly_exception",
    confidence: 0.9,
    patterns: [
      /\b(?:is|estar[áa]?|est[áa])\s+(?:on\s+)?(?:vacation|vacaciones)\b/i,
      /\bde\s+vacaciones\b/i,
      /\bon\s+vacation\b/i,
      /\b(?:sick leave|licencia\s+m[ée]dica|baja\s+m[ée]dica|enfermo|enferma)\b/i,
      /\bno\s+(?:puede|va a poder|estar[áa])\s+(?:trabajar|venir)\b/i,
      /\b(?:not available|no\s+disponible|no\s+est[áa]\s+disponible)\b/i,
      /\bfranco\b/i,
    ],
  },
  {
    intent: "supplier_followup",
    confidence: 0.9,
    patterns: [
      /\bfollow[\s-]?up\s+with\b.*\b(supplier|provider|distributor)\b/i,
      /\b(seguimiento|seguir)\b.*\bproveedor\b/i,
      /\bfollow[\s-]?up\b.*\bproveedor\b/i,
      /\bproveedor\s+de\b/i,
      /\bcontactar\s+(?:al\s+)?proveedor\b/i,
    ],
  },
  {
    intent: "event",
    confidence: 0.88,
    patterns: [
      /\b(schedule|set up|book)\s+(?:a\s+)?(meeting|call|appointment)\b/i,
      /\b(agendar|programar|coordinar)\s+(?:una\s+)?(reuni[óo]n|llamada|cita)\b/i,
      /\breuni[óo]n\s+con\b/i,
      /\bmeeting\s+with\b/i,
      /\bcita\s+con\b/i,
      /\bappointment\s+with\b/i,
    ],
  },
  {
    intent: "reminder",
    confidence: 0.9,
    patterns: [
      /\bremind me\b/i,
      /\brecord(?:a|á)me\b/i,
      /\brecu[ée]rdame\b/i,
      /\bno me olvides\b/i,
      /\breminder\b/i,
      /\brecordatorio\b/i,
    ],
  },
  {
    intent: "note",
    confidence: 0.85,
    patterns: [
      /\bnote:\s*/i,
      /\bnota:\s*/i,
      /\bapunta\b/i,
      /\banota\b/i,
      /\btake a note\b/i,
    ],
  },
  {
    intent: "staff_issue",
    confidence: 0.75,
    patterns: [
      /\b(staff|team|emplead[oa]|personal)\s+(issue|problem|tema|problema|conflicto)\b/i,
      /\bproblema\s+con\s+(?:el\s+)?(?:equipo|personal|emplead)/i,
      /\bllegó tarde\b|\bllego tarde\b|\bfalt[óo]\b/i,
    ],
  },
]

/** Words that signal a task (action verbs) used as the default classifier. */
const TASK_HINTS = [
  /\bpedir\b/i, /\bcomprar\b/i, /\border\b/i, /\bbuy\b/i, /\bcall\b/i, /\bllamar\b/i,
  /\brevisar\b/i, /\bcheck\b/i, /\bpagar\b/i, /\bpay\b/i, /\benviar\b/i, /\bsend\b/i,
  /\bpreparar\b/i, /\bprepare\b/i, /\barreglar\b/i, /\bfix\b/i, /\bactualizar\b/i, /\bupdate\b/i,
]

function classifyIntent(text: string): { intent: CommandIntent; confidence: number } {
  for (const rule of INTENT_RULES) {
    if (rule.patterns.some((p) => p.test(text))) {
      return { intent: rule.intent, confidence: rule.confidence }
    }
  }
  if (TASK_HINTS.some((p) => p.test(text))) {
    return { intent: "task", confidence: 0.7 }
  }
  // Default: if it has a date/time it's probably a task; otherwise a note.
  return { intent: "task", confidence: 0.5 }
}

// ---- Title / subject cleanup ----

const LEADING_PHRASES = [
  // task-creation prefixes
  /^crear?\s+(?:una\s+)?tarea\s*:?\s*/i,
  /^nueva\s+tarea\s*:?\s*/i,
  /^tarea\s+urgente\s*:?\s*/i,
  /^tarea\s*:\s*/i,
  /^create\s+(?:a\s+)?task\s*:?\s*/i,
  /^new\s+task\s*:?\s*/i,
  /^add\s+(?:a\s+)?task\s*:?\s*/i,
  /^remind me (?:to|that)?\s*/i,
  /^record(?:a|á)me (?:que|de|a)?\s*/i,
  /^recu[ée]rdame (?:que|de|a)?\s*/i,
  /^(?:please\s+)?schedule (?:a\s+)?/i,
  /^agendar?\s+(?:una\s+)?/i,
  /^programar?\s+(?:una\s+)?/i,
  /^coordinar?\s+(?:una\s+)?/i,
  /^marketing idea:?\s*/i,
  /^idea de marketing:?\s*/i,
  /^idea de contenido:?\s*/i,
  /^content idea:?\s*/i,
  /^note:?\s*/i,
  /^nota:?\s*/i,
  /^follow[\s-]?up (?:with)?\s*/i,
  /^seguimiento (?:con|de|al)?\s*/i,
  /^(?:hay que|tengo que|necesito|debo)\s*/i,
  /^(?:i need to|i have to|need to)\s*/i,
  // complete-task verbs
  /^mark\s+/i,
  /^(?:complete|finish)\s+(?:the\s+)?task\s*/i,
  /^(?:complet(?:a|á|ar)|termin(?:a|á|ar)|finaliz(?:a|á|ar))\s+(?:la\s+|el\s+)?tarea\s+/i,
  /^marc(?:a|á)\s+(?:la\s+|el\s+)?/i,
  /^ya\s+(?:hice|termin[ée]|complet[ée])\s+/i,
  // assign-task verbs
  /^(?:re)?asign(?:a|á|ar)\s+(?:la\s+|el\s+)?(?:tarea\s+)?/i,
  /^assign\s+(?:the\s+)?(?:task\s+)?/i,
  /^dale\s+(?:la\s+|el\s+)?/i,
]

/** Strip trailing "as done/completed" / "como hecha/completada" from a task ref. */
function stripCompletionTail(text: string): string {
  return text
    .replace(/\bas\s+(done|complete[d]?|finished)\s*$/i, "")
    .replace(/\bcomo\s+(hecha|hecho|completad[ao]|list[ao]|termin[ao]d[ao])\s*$/i, "")
    .replace(/\bya\s*$/i, "")
    .trim()
}

function cleanTitle(text: string): string {
  let t = text
  for (const re of LEADING_PHRASES) t = t.replace(re, "")
  // Strip explicit priority phrases ("..., prioridad alta", "high priority").
  t = t.replace(
    /\s*,?\s*(?:prioridad\s+(?:cr[ií]tica|urgente|alta|media|baja)|(?:alta|baja)\s+prioridad|(?:critical|high|medium|low)\s+priority)\s*$/i,
    "",
  )
  // collapse whitespace and stray connectors left by date/time removal
  t = t.replace(/\s+/g, " ").trim()
  t = t.replace(/\b(on|at|the|el|la|las|los|a las|de|del)\s*$/i, "").trim()
  t = t.replace(/^[,.;:\s-]+|[,.;:\s-]+$/g, "").trim()
  if (t.length === 0) return text.trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** Try to extract a subject like a supplier or person name after "with"/"con". */
function extractSubject(text: string): string | undefined {
  const m =
    text.match(/\bwith\s+([A-ZÁÉÍÓÚ][\w'-]*(?:\s+[A-ZÁÉÍÓÚ][\w'-]*)*)/) ||
    text.match(/\bcon\s+([A-ZÁÉÍÓÚ][\w'-]*(?:\s+[A-ZÁÉÍÓÚ][\w'-]*)*)/)
  if (m) return m[1].trim()
  const sup = text.match(/\bproveedor\s+de\s+([\wáéíóúñ]+)/i) || text.match(/\b(milk|coffee|leche|caf[ée])\s+supplier\b/i)
  if (sup) return (sup[1] || sup[0]).trim()
  return undefined
}

/**
 * For an assign command, split the text into the task reference and the
 * assignee. Handles "assign X to Y" and "asigná/dale/reasigná X a Y".
 */
function extractAssignment(text: string): { taskRef: string; assignee?: string } {
  // Find the connector ("to" / "a") closest to the end so multi-word task
  // references stay intact.
  const toMatch = text.match(/\bto\s+([A-ZÁÉÍÓÚ][\wáéíóúñ'-]*(?:\s+[A-ZÁÉÍÓÚ][\wáéíóúñ'-]*)*)\s*$/)
  const aMatch = text.match(/\ba\s+([A-ZÁÉÍÓÚ][\wáéíóúñ'-]*(?:\s+[A-ZÁÉÍÓÚ][\wáéíóúñ'-]*)*)\s*$/)
  const m = toMatch || aMatch
  if (m) {
    const assignee = m[1].trim()
    const taskRef = text.slice(0, m.index).trim()
    return { taskRef, assignee }
  }
  // "que María haga la limpieza" form.
  const que = text.match(/\bque\s+([A-ZÁÉÍÓÚ][\wáéíóúñ'-]*)\s+(?:se\s+encargue\s+de|haga(?:\s+de)?)\s+(.+)$/i)
  if (que) return { taskRef: que[2].trim(), assignee: que[1].trim() }
  return { taskRef: text }
}

// ---- Main entry ----

export function parseCommand(raw: string, ref: Date = new Date()): ParsedCommand {
  const trimmed = raw.trim()
  const { intent, confidence } = classifyIntent(trimmed)

  // Action commands on existing tasks are handled up front — they reference a
  // task by title rather than creating one, so they skip date/recurrence logic.
  if (intent === "assign_task") {
    const { taskRef, assignee } = extractAssignment(trimmed)
    const title = cleanTitle(taskRef)
    return {
      intent,
      confidence,
      title,
      date: null,
      time: null,
      recurrence: "once",
      subject: assignee,
      assignee,
      rationale: assignee
        ? `Lo interpreté como reasignar la tarea "${title}" a ${assignee}.`
        : `Lo interpreté como reasignar la tarea "${title}".`,
      raw: trimmed,
    }
  }

  if (intent === "complete_task") {
    const title = cleanTitle(stripCompletionTail(trimmed))
    return {
      intent,
      confidence,
      title,
      date: null,
      time: null,
      recurrence: "once",
      rationale: `Lo interpreté como completar la tarea "${title}".`,
      raw: trimmed,
    }
  }

  // Pull structured bits out, keeping a working string for the title.
  const timeRes = extractTime(trimmed)
  const dateRes = extractDate(timeRes.rest, ref)
  const recRes = extractRecurrence(dateRes.rest)

  const subject = extractSubject(trimmed)
  const title = cleanTitle(recRes.rest)

  // Default time for reminders/events without an explicit time.
  let time = timeRes.time || null
  let date = dateRes.date

  if (intent === "event" && !time) time = "10:00"
  if (intent === "reminder" && !time) time = "09:00"
  // Recurring reminders without a date start today.
  if (recRes.recurrence !== "once" && !date) date = iso(ref)

  const rationale = buildRationale(intent, { date, time, recurrence: recRes.recurrence, subject, interval_days: recRes.interval_days })

  return {
    intent,
    confidence,
    title,
    date,
    time,
    recurrence: recRes.recurrence,
    interval_days: recRes.interval_days,
    subject,
    duration_min: intent === "event" ? 60 : undefined,
    rationale,
    raw: trimmed,
  }
}

function buildRationale(
  intent: CommandIntent,
  ctx: { date: string | null; time: string | null; recurrence: ReminderRecurrence; subject?: string; interval_days?: number },
): string {
  const parts: string[] = []
  switch (intent) {
    case "reminder":
      parts.push("Lo interpreté como un recordatorio")
      break
    case "event":
      parts.push("Lo interpreté como un evento de calendario")
      break
    case "marketing_idea":
      parts.push("Lo interpreté como una idea de marketing")
      break
    case "supplier_followup":
      parts.push("Lo interpreté como un seguimiento de proveedor")
      break
    case "weekly_exception":
      parts.push("Lo interpreté como una novedad de disponibilidad del equipo")
      break
    case "staff_issue":
      parts.push("Lo interpreté como un tema de personal")
      break
    case "note":
      parts.push("Lo guardé como una nota")
      break
    default:
      parts.push("Lo interpreté como una tarea")
  }
  if (ctx.subject) parts.push(`con ${ctx.subject}`)
  if (ctx.date) parts.push(`para el ${ctx.date}`)
  if (ctx.time) parts.push(`a las ${ctx.time}`)
  if (ctx.recurrence === "daily") parts.push("repitiéndose todos los días")
  else if (ctx.recurrence === "weekly") parts.push("repitiéndose cada semana")
  else if (ctx.recurrence === "monthly") parts.push("repitiéndose cada mes")
  else if (ctx.recurrence === "custom" && ctx.interval_days) parts.push(`cada ${ctx.interval_days} días`)
  return parts.join(" ") + "."
}

// ---- Mapping helpers for the store ----

/** Maps a weekly-exception command to a SpecialDemand-free employee exception type. */
export function exceptionTypeFromText(raw: string): "vacation" | "sick_leave" | "unavailable" {
  const lower = raw.toLowerCase()
  if (/\b(sick|enferm|licencia\s+m[ée]dica|baja\s+m[ée]dica)\b/i.test(lower)) return "sick_leave"
  if (/\b(vacation|vacaciones)\b/i.test(lower)) return "vacation"
  return "unavailable"
}

/** Maps a command to a follow-up kind. */
export function followUpKindFromIntent(intent: CommandIntent): "supplier" | "staff" | "operational" {
  if (intent === "supplier_followup") return "supplier"
  if (intent === "staff_issue") return "staff"
  return "operational"
}

/** Operational area inferred from intent + raw text (shared by Command Center and Alfred chat). */
export function areaFromCommand(intent: CommandIntent, raw: string): TaskArea {
  if (intent === "supplier_followup") return "suppliers"
  if (intent === "staff_issue") return "hr"
  if (intent === "marketing_idea") return "marketing"
  if (/\bstock|inventario|insumo/i.test(raw)) return "stock"
  if (/\bmantenimiento|maintenance|reparar|arreglar/i.test(raw)) return "maintenance"
  return "operations"
}

/** Priority inferred from a parsed command (shared by Command Center and Alfred chat). */
export function priorityFromCommand(parsed: ParsedCommand, todayIso: string): TaskPriority {
  const raw = parsed.raw
  // Explicit priority phrases take precedence ("prioridad alta", "high priority").
  if (/\b(?:prioridad\s+(?:cr[ií]tica|urgente)|critical\s+priority)\b/i.test(raw)) return "critical"
  if (/\b(?:prioridad\s+alta|alta\s+prioridad|high\s+priority)\b/i.test(raw)) return "high"
  if (/\b(?:prioridad\s+media|medium\s+priority)\b/i.test(raw)) return "medium"
  if (/\b(?:prioridad\s+baja|baja\s+prioridad|low\s+priority)\b/i.test(raw)) return "low"
  // Otherwise infer from urgency words / due date.
  if (/\burgent|urgente|cr[ií]tico|critical|ya\b|asap/i.test(raw)) return "critical"
  if (parsed.date && parsed.date <= todayIso) return "high"
  return "medium"
}

/** Maps the parser's reminder recurrence onto the executive task recurrence model. */
export function taskRecurrenceFromCommand(rec: ReminderRecurrence): TaskRecurrence {
  switch (rec) {
    case "daily":
      return "daily"
    case "weekly":
      return "weekly"
    case "monthly":
      return "monthly"
    case "custom":
      return "custom"
    default:
      return "none"
  }
}
