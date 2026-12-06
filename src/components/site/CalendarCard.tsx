import { addDays, format, isSameDay, isWeekend, startOfWeek } from 'date-fns'
import { ro } from 'date-fns/locale'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { calendarRules } from '../../config/calendar'
import { getBackend } from '../../lib/backend'
import { earliestDate, isFullyBooked, isWorkingDay, toIsoDate } from '../../lib/dates'
import { href } from '../../lib/useRoute'

const weekdays = ['L', 'Ma', 'Mi', 'J', 'V']

/**
 * Cardul din primul ecran cu calendarul: zilele lucrătoare din săptămâna curentă și cea următoare,
 * cu prima zi în care se poate primi o comandă. Aceleași reguli ca la pasul „Data” din formular.
 */
export function CalendarCard() {
  const [booked, setBooked] = useState<Record<string, number>>({})

  // zilele pline și cele închise de echipă, ca în formularul de comandă; fără server rămân libere
  useEffect(() => {
    let live = true
    getBackend()
      .then((b) => Promise.all([b.bookedCounts(), b.closedDays()]))
      .then(([counts, closed]) => {
        if (!live) return
        const full = Object.fromEntries(closed.map((c) => [c.day, calendarRules.maxOrdersPerDay]))
        setBooked({ ...counts, ...full })
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])

  const { days, first } = useMemo(() => {
    const today = new Date()
    const earliest = earliestDate(calendarRules.baseLeadDays, today)
    // în weekend arătăm de la săptămâna care vine
    const monday = startOfWeek(isWeekend(today) ? addDays(today, 2) : today, { weekStartsOn: 1 })
    const list = Array.from({ length: 14 }, (_, i) => addDays(monday, i)).filter((d) => !isWeekend(d))
    const isFree = (d: Date) => d >= earliest && isWorkingDay(d) && !isFullyBooked(d, booked)
    let firstFree = earliest
    for (let i = 0; i < 60 && !isFree(firstFree); i++) firstFree = addDays(firstFree, 1)
    return {
      first: firstFree,
      days: list.map((d) => ({
        date: d,
        free: isFree(d),
        booked: d >= earliest && isWorkingDay(d) && isFullyBooked(d, booked),
      })),
    }
  }, [booked])

  const firstLabel = format(first, 'EEEE, d MMMM', { locale: ro })

  return (
    <a className="hc-card hc-calendar is-accent" href={href('comanda')}>
      <ArrowUpRight className="hc-go" size={18} aria-hidden="true" />
      <div className="hc-cal" aria-hidden="true">
        {weekdays.map((w) => (
          <span key={w} className="hc-cal-wd">
            {w}
          </span>
        ))}
        {days.map(({ date, free, booked: full }) => (
          <span
            key={toIsoDate(date)}
            className={[
              'hc-cal-day',
              free ? 'is-free' : 'is-off',
              full && 'is-booked',
              isSameDay(date, first) && 'is-first',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {format(date, 'd')}
          </span>
        ))}
      </div>
      <span className="hc-text">
        <strong>Calendar de livrări</strong>
        <span>Prima zi liberă: {firstLabel}</span>
      </span>
    </a>
  )
}
