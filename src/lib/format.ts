const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

export const money = (n: number) => cop.format(Math.round(n))

const longDate = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Bogota' })
const shortDow = new Intl.DateTimeFormat('es-CO', { weekday: 'short', timeZone: 'America/Bogota' })
const shortMon = new Intl.DateTimeFormat('es-CO', { month: 'short', timeZone: 'America/Bogota' })

/** yyyy-mm-dd (Bogotá) → Date al mediodía para evitar saltos de zona horaria */
export const fromISODate = (d: string) => new Date(`${d}T12:00:00-05:00`)

export const toISODate = (d: Date) => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
  return parts // en-CA ya da yyyy-mm-dd
}

export const prettyDate = (iso: string) => {
  const s = longDate.format(fromISODate(iso))
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export const dayChip = (iso: string) => {
  const d = fromISODate(iso)
  return {
    dow: shortDow.format(d).replace('.', '').toUpperCase(),
    num: Number(iso.slice(8, 10)),
    mon: shortMon.format(d).replace('.', '').toUpperCase(),
  }
}

/** Próximos `count` días hábiles para agendar (excluye domingos), empezando mañana. */
export function upcomingDates(count = 6, from = new Date()): string[] {
  const out: string[] = []
  let cursor = new Date(from.getTime())
  while (out.length < count) {
    cursor = new Date(cursor.getTime() + 86400000)
    const iso = toISODate(cursor)
    if (fromISODate(iso).getDay() !== 0) out.push(iso)
  }
  return out
}

export const waLink = (phone: string, text: string) => {
  const digits = phone.replace(/\D/g, '')
  const full = digits.length === 10 ? `57${digits}` : digits
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`
}
