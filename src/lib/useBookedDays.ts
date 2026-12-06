import { useEffect, useState } from 'react'
import { calendarRules } from '../config/calendar'
import { getBackend } from './backend'

/**
 * Zilele pline (comenzi programate) și cele închise de echipă, pe zi: „YYYY-MM-DD” → număr de comenzi.
 * Zilele închise apar ca pline. `unknown` = serverul n-a răspuns, deci nu știm ce e ocupat.
 * `refreshKey` reîncarcă datele când se schimbă (ex. după o comandă nouă).
 */
export function useBookedDays(refreshKey?: unknown) {
  const [booked, setBooked] = useState<Record<string, number>>({})
  const [unknown, setUnknown] = useState(false)

  useEffect(() => {
    let cancelled = false
    getBackend()
      .then((b) => Promise.all([b.bookedCounts(), b.closedDays()]))
      .then(([counts, closed]) => {
        if (cancelled) return
        const full = Object.fromEntries(closed.map((c) => [c.day, calendarRules.maxOrdersPerDay]))
        setBooked({ ...counts, ...full })
        setUnknown(false)
      })
      .catch(() => {
        if (cancelled) return
        // fără răspuns de la server lăsăm orice zi lucrătoare, dar clientul află că data se confirmă
        setBooked({})
        setUnknown(true)
      })
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  return { booked, unknown }
}
