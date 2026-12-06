import { addDays, addMonths, endOfMonth, format, getISODay, startOfDay, startOfMonth } from 'date-fns'
import { ro } from 'date-fns/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { calendarRules } from '../../config/calendar'
import { earliestDate, isFullyBooked, isWorkingDay, latestDate, toIsoDate } from '../../lib/dates'
import { useBookedDays } from '../../lib/useBookedDays'

const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du']

type DayState = 'free' | 'booked' | 'off'

/**
 * Cardul de pe prima pagină: luna întreagă, cu zilele libere pentru comenzi.
 * O zi liberă deschide comanda cu data deja aleasă. Termenul e cel de bază (comandă din catalog);
 * pentru elemente la comandă sau volume mari, pasul cu data din formular îl mută mai târziu.
 */
export function AvailabilityCard() {
  const { booked } = useBookedDays()

  const { earliest, latest } = useMemo(() => {
    const today = startOfDay(new Date())
    return { earliest: earliestDate(calendarRules.baseLeadDays, today), latest: latestDate(today) }
  }, [])
  // pornim din luna primei zile disponibile; se poate merge până la ultima lună în care se primesc comenzi
  const firstMonth = startOfMonth(earliest)
  const lastMonth = startOfMonth(latest)
  const [month, setMonth] = useState(firstMonth)

  const cells = useMemo(() => {
    const blanks = getISODay(month) - 1 // luni = 1
    const days = Array.from({ length: endOfMonth(month).getDate() }, (_, i) => {
      const d = addDays(month, i)
      const state: DayState =
        d < earliest || d > latest || !isWorkingDay(d) ? 'off' : isFullyBooked(d, booked) ? 'booked' : 'free'
      return { date: d, iso: toIsoDate(d), state }
    })
    return [...Array.from({ length: blanks }, () => null), ...days]
  }, [month, earliest, latest, booked])

  const canPrev = month > firstMonth
  const canNext = month < lastMonth
  const monthName = format(month, 'LLLL', { locale: ro })

  return (
    <div className="hc-card hc-calendar">
      <div className="hcal-head">
        <strong className="hcal-month" aria-live="polite">
          {monthName} <span>{format(month, 'yyyy')}</span>
        </strong>
        <div className="hcal-navs">
          <button
            type="button"
            className="hcal-nav"
            onClick={() => setMonth(addMonths(month, -1))}
            disabled={!canPrev}
            aria-label="Luna anterioară"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="hcal-nav"
            onClick={() => setMonth(addMonths(month, 1))}
            disabled={!canNext}
            aria-label="Luna următoare"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="hcal-grid">
        {WEEKDAYS.map((w) => (
          <span key={w} className="hcal-wd" aria-hidden="true">
            {w}
          </span>
        ))}
        {cells.map((cell, i) => {
          if (!cell) return <span key={`gol-${i}`} aria-hidden="true" />
          const { date, iso, state } = cell
          const label = format(date, 'EEEE, d MMMM', { locale: ro })
          const day = format(date, 'd')
          return state === 'free' ? (
            <a key={iso} className="hcal-day is-free" href={`#/comanda?data=${iso}`}>
              <span aria-hidden="true">{day}</span>
              <span className="sr-only">{label}: liber, comandați pentru această zi</span>
            </a>
          ) : (
            <span key={iso} className={`hcal-day is-${state}`} title={state === 'booked' ? 'Zi ocupată' : undefined}>
              <span aria-hidden="true">{day}</span>
              <span className="sr-only">
                {label}: {state === 'booked' ? 'ocupat' : 'indisponibil'}
              </span>
            </span>
          )
        })}
      </div>
    </div>
  )
}
