// Setările site-ului schimbate din panoul admin (Setări): prețuri și produse, datele firmei, factura,
// calendarul, elementele la comandă și textele paginilor.
//
// Valorile din src/config sunt cele implicite. La pornire se aplică peste ele setările salvate, apoi se
// desenează site-ul. Cu Supabase, setările stau în tabelul site_settings (le citește oricine, le schimbă
// doar adminul) și se păstrează și în browser, ca pagina să se deschidă imediat la vizita următoare;
// în modul demonstrativ stau doar în acest browser.
import { calendarRules, holidays } from '../config/calendar'
import {
  crateSize,
  customRules,
  defaultProductSettings,
  deliveryRules,
  finishes,
  setProducts,
  volumeDiscounts,
  woodTypes,
} from '../config/catalog'
import type { Finish, ProductSetting, WoodType } from '../config/catalog'
import { billing, company } from '../config/company'
import { setTextOverrides } from '../config/texts'

type Company = Omit<typeof company, 'mapZoom'>

export interface SiteSettings {
  company: Company
  billing: typeof billing
  delivery: { fee: number | null; freeFrom: number }
  /** Reduceri după valoarea comenzii (fără TVA); `pct` e fracție (0,05 = 5%). */
  discounts: { minSubtotal: number; pct: number }[]
  calendar: typeof calendarRules
  /** Zilele libere legale, YYYY-MM-DD. */
  holidays: string[]
  /** Lădița (pentru set și textele care o pomenesc), în mm. */
  crate: typeof crateSize
  /** Produsele, în ordinea de pe site. */
  products: ProductSetting[]
  wood: WoodType[]
  finishes: Finish[]
  custom: typeof customRules
  /** Textele schimbate (cheie → text); cele lipsă rămân cele din cod. */
  texts: Record<string, string>
  updatedAt?: string
}

/** În modul demonstrativ: setările salvate din panou. */
export const DEMO_SETTINGS_KEY = 'slavic.siteSettings'
/** Cu Supabase: ultima copie primită de la server. */
const CACHE_KEY = 'slavic.siteSettings.cache'

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T

function snapshot(): SiteSettings {
  const { mapZoom: _zoom, ...companyData } = company
  return clone({
    company: companyData,
    billing,
    delivery: deliveryRules,
    discounts: volumeDiscounts,
    calendar: calendarRules,
    holidays,
    crate: crateSize,
    products: defaultProductSettings(),
    wood: woodTypes,
    finishes,
    custom: customRules,
    texts: {},
  })
}

/** Valorile din cod, luate înainte de orice setare salvată. */
const defaults = snapshot()

export const defaultSettings = () => clone(defaults)

let current: SiteSettings = clone(defaults)

/** Setările în vigoare (copie: se poate edita fără să schimbe site-ul până la salvare). */
export const currentSettings = () => clone(current)

const replace = <T,>(target: T[], items: T[]) => target.splice(0, target.length, ...clone(items))

function apply(saved: Partial<SiteSettings> | null) {
  const s: SiteSettings = { ...clone(defaults), ...(saved ?? {}) }
  // setările salvate înainte de un câmp nou nu-l au: îl ia din valorile din cod
  for (const key of ['company', 'billing', 'delivery', 'calendar', 'crate', 'custom'] as const) {
    Object.assign(s, { [key]: { ...clone(defaults[key]), ...(s[key] ?? {}) } })
  }
  Object.assign(company, clone(defaults.company), s.company)
  Object.assign(billing, defaults.billing, s.billing)
  Object.assign(deliveryRules, defaults.delivery, s.delivery)
  // prima reducere care se potrivește e cea mai mare: de la pragul cel mai mare în jos
  replace(volumeDiscounts, [...s.discounts].sort((a, b) => b.minSubtotal - a.minSubtotal))
  Object.assign(calendarRules, defaults.calendar, s.calendar)
  replace(holidays, [...s.holidays].sort())
  Object.assign(crateSize, defaults.crate, s.crate)
  replace(woodTypes, s.wood)
  replace(finishes, s.finishes)
  Object.assign(customRules, clone(defaults.custom), clone(s.custom))
  setProducts(saved?.products ?? null)
  setTextOverrides(s.texts ?? {})
  current = clone(s)
}

function safeApply(saved: Partial<SiteSettings> | null) {
  try {
    apply(saved)
  } catch (e) {
    console.error('Setările salvate nu au putut fi aplicate; site-ul folosește valorile implicite.', e)
    apply(null)
  }
}

const remote = () => {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  return url && key ? { url: url.replace(/\/$/, ''), key } : null
}

function readStored(key: string): Partial<SiteSettings> | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as Partial<SiteSettings>) : null
  } catch {
    return null
  }
}

function writeStored(key: string, settings: SiteSettings | null) {
  try {
    if (settings) localStorage.setItem(key, JSON.stringify(settings))
    else localStorage.removeItem(key)
  } catch {
    // browserul nu păstrează nimic (mod privat): setările se citesc de la server la fiecare vizită
  }
}

/** Setările de pe server, fără clientul Supabase (o cerere mică, la fiecare deschidere a site-ului). */
async function fetchRemote(server: { url: string; key: string }): Promise<SiteSettings | null> {
  const res = await fetch(`${server.url}/rest/v1/site_settings?id=eq.1&select=data`, {
    headers: { apikey: server.key, Authorization: `Bearer ${server.key}` },
  })
  if (!res.ok) throw new Error(`site_settings: ${res.status}`)
  const rows = (await res.json()) as { data: SiteSettings }[]
  return rows[0]?.data ?? null
}

let render: () => void = () => {}

/**
 * Aplică setările și desenează site-ul. Cu Supabase: din copia din browser, imediat; dacă serverul are
 * altele, le aplică și redesenează. La prima vizită (fără copie) așteaptă serverul cel mult 2,5 secunde.
 */
export function startSiteSettings(draw: () => void) {
  render = draw
  const server = remote()
  if (!server) {
    safeApply(readStored(DEMO_SETTINGS_KEY))
    render()
    return
  }
  const cached = readStored(CACHE_KEY)
  let drawn = false
  const drawOnce = () => {
    if (drawn) return
    drawn = true
    render()
  }
  if (cached) {
    safeApply(cached)
    drawOnce()
  } else {
    setTimeout(drawOnce, 2500)
  }
  fetchRemote(server)
    .then((fresh) => {
      const changed = JSON.stringify(fresh) !== JSON.stringify(cached)
      if (changed) {
        writeStored(CACHE_KEY, fresh)
        safeApply(fresh)
      }
      if (!drawn) drawOnce()
      else if (changed) render()
    })
    .catch((e: unknown) => {
      console.warn('Setările site-ului nu au putut fi citite de pe server.', e)
      drawOnce()
    })
}

/** După salvarea din panou: setările noi se aplică pe loc, fără reîncărcarea paginii. */
export function settingsSaved(settings: SiteSettings) {
  writeStored(remote() ? CACHE_KEY : DEMO_SETTINGS_KEY, settings)
  safeApply(settings)
  render()
}
