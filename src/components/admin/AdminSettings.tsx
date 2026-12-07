import { Building2, CalendarDays, Package, Receipt, RotateCcw, Ruler, Type } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { ComponentType } from 'react'
import { useAccount } from '../../lib/account'
import { currentSettings, defaultSettings, settingsSaved } from '../../lib/siteSettings'
import type { SiteSettings } from '../../lib/siteSettings'
import { useHashParam } from '../../lib/useRoute'
import { Notice } from '../account/shared'
import { errorText } from '../account/util'
import {
  CalendarSettings,
  CompanySettings,
  CustomSettings,
  OrdersSettings,
  ProductsSettings,
  TextsSettings,
} from './settings/sections'
import type { SectionProps } from './settings/sections'

interface Category {
  id: string
  title: string
  text: string
  icon: ComponentType<{ size?: number; 'aria-hidden'?: boolean }>
  /** Ce parte din setări schimbă (pentru „Modificat” și „Valorile inițiale”). */
  keys: (keyof SiteSettings)[]
  Section: ComponentType<SectionProps>
}

const categories: Category[] = [
  {
    id: 'produse',
    title: 'Produse și prețuri',
    text: 'Prețurile, dimensiunile, ordinea și vizibilitatea produselor din catalog.',
    icon: Package,
    keys: ['products', 'crate'],
    Section: ProductsSettings,
  },
  {
    id: 'comenzi',
    title: 'Comenzi și factură',
    text: 'TVA, valabilitatea proformei, livrarea și reducerile de volum.',
    icon: Receipt,
    keys: ['billing', 'delivery', 'discounts'],
    Section: OrdersSettings,
  },
  {
    id: 'calendar',
    title: 'Calendar',
    text: 'Termenele de execuție, câte comenzi pe zi și sărbătorile.',
    icon: CalendarDays,
    keys: ['calendar', 'holidays'],
    Section: CalendarSettings,
  },
  {
    id: 'personalizate',
    title: 'Elemente la comandă',
    text: 'Speciile de lemn, finisajele și dimensiunile permise.',
    icon: Ruler,
    keys: ['wood', 'finishes', 'custom'],
    Section: CustomSettings,
  },
  {
    id: 'firma',
    title: 'Firma',
    text: 'Datele de pe factură, contul bancar, contactele și programul.',
    icon: Building2,
    keys: ['company'],
    Section: CompanySettings,
  },
  {
    id: 'texte',
    title: 'Texte',
    text: 'Titlurile și textele paginilor site-ului.',
    icon: Type,
    keys: ['texts'],
    Section: TextsSettings,
  },
]

const SAVED_FLAG = 'slavic.settingsSaved'
/** Modificările nesalvate rămân și dacă adminul trece pe altă secțiune a panoului și revine. */
let pending: SiteSettings | null = null
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const pick = (s: SiteSettings, keys: (keyof SiteSettings)[]) => keys.map((k) => s[k])

/** Greșelile care ar strica site-ul sau factura; setările nu se salvează până nu sunt corectate. */
function problems(s: SiteSettings): string[] {
  const out: string[] = []
  const bad = (n: number | null | undefined, min = 0) => n === null || n === undefined || !Number.isFinite(n) || n < min
  for (const p of s.products) {
    const name = p.name.trim() || 'Un produs fără nume'
    if (!p.name.trim()) out.push('Toate produsele trebuie să aibă denumire.')
    if (bad(p.price) || (p.status === 'activ' && p.price <= 0)) out.push(`${name}: prețul trebuie să fie mai mare ca 0.`)
    if (bad(p.minQty, 1)) out.push(`${name}: comanda minimă trebuie să fie cel puțin 1.`)
    if (bad(p.piecesPerPallet, 1)) out.push(`${name}: bucățile pe palet trebuie să fie cel puțin 1.`)
    if (p.dims && [p.dims.lengthMm, p.dims.widthMm, p.dims.thicknessMm].some((n) => bad(n) || n <= 0))
      out.push(`${name}: dimensiunile trebuie să fie mai mari ca 0.`)
  }
  if (!s.products.some((p) => p.status === 'activ')) out.push('Cel puțin un produs trebuie să fie activ.')
  if (bad(s.billing.vatRate) || s.billing.vatRate >= 1) out.push('Cota de TVA trebuie să fie între 0 și 99%.')
  if (bad(s.billing.validityDays, 1)) out.push('Factura trebuie să fie valabilă cel puțin o zi.')
  if (!/^[A-Z0-9]{1,8}$/.test(s.billing.prefix)) out.push('Prefixul facturii: doar litere și cifre, cel mult 8.')
  if (s.delivery.fee !== null && bad(s.delivery.fee)) out.push('Taxa de livrare nu poate fi negativă.')
  if (s.discounts.some((d) => bad(d.minSubtotal) || bad(d.pct) || d.pct >= 1)) out.push('Reducerile: sumă pozitivă și procent sub 100%.')
  if (bad(s.calendar.maxOrdersPerDay, 1)) out.push('Calendarul: cel puțin o comandă pe zi.')
  if (bad(s.calendar.maxMonthsAhead, 1)) out.push('Calendarul: data se poate alege cel puțin o lună înainte.')
  if ([s.calendar.baseLeadDays, s.calendar.customLeadDays, s.calendar.largeOrderLeadDays, s.calendar.largeOrderPieces].some((n) => bad(n)))
    out.push('Calendarul: termenele nu pot fi negative.')
  if (s.wood.length === 0 || s.wood.some((w) => !w.name.trim() || bad(w.pricePerM3) || w.pricePerM3 <= 0))
    out.push('Speciile de lemn: fiecare cu nume și preț mai mare ca 0.')
  if (s.finishes.some((f) => !f.name.trim() || bad(f.surchargePct))) out.push('Finisajele: fiecare cu nume și majorare pozitivă.')
  for (const [key, l] of Object.entries(s.custom.limitsMm)) {
    if (bad(l.min) || bad(l.max) || l.min <= 0 || l.min > l.max) out.push(`Dimensiunile permise (${key === 'length' ? 'lungime' : key === 'width' ? 'lățime' : 'grosime'}): minimul trebuie să fie sub maxim.`)
  }
  if (!s.company.name.trim()) out.push('Firma: denumirea nu poate lipsi.')
  if (!s.company.bank.iban.trim()) out.push('Firma: IBAN-ul nu poate lipsi (apare pe factură).')
  return [...new Set(out)]
}

export function AdminSettings() {
  const { backend } = useAccount()
  const categoryId = useHashParam('categorie') ?? 'produse'
  const category = categories.find((c) => c.id === categoryId) ?? categories[0]
  const [saved, setSaved] = useState(currentSettings)
  const [draft, setDraftState] = useState(() => pending ?? currentSettings())
  const setDraft = (next: SiteSettings | ((d: SiteSettings) => SiteSettings)) =>
    setDraftState((d) => {
      const value = typeof next === 'function' ? next(d) : next
      pending = same(value, saved) ? null : value
      return value
    })
  const [busy, setBusy] = useState(false)
  const [showProblems, setShowProblems] = useState(false)
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(() => {
    // după salvare, site-ul se redesenează cu setările noi: mesajul vine de dinainte
    const text = sessionStorage.getItem(SAVED_FLAG)
    sessionStorage.removeItem(SAVED_FLAG)
    return text ? { kind: 'ok', text } : null
  })

  const dirty = !same(draft, saved)
  const errors = problems(draft)

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const set = (patch: Partial<SiteSettings>) => {
    setDraft((d) => ({ ...d, ...patch }))
    setMessage(null)
  }

  const save = async () => {
    setShowProblems(true)
    if (errors.length > 0 || !backend) return
    setBusy(true)
    try {
      const next = { ...draft, updatedAt: new Date().toISOString() }
      await backend.admin.saveSettings(next)
      setSaved(next)
      pending = null
      const text =
        backend.mode === 'demo'
          ? 'Salvat. În modul demonstrativ, schimbările se văd doar în acest browser.'
          : 'Salvat. Vizitatorii văd schimbările la următoarea deschidere a site-ului.'
      sessionStorage.setItem(SAVED_FLAG, text)
      settingsSaved(next)
    } catch (e) {
      setMessage({ kind: 'error', text: errorText(e) })
    } finally {
      setBusy(false)
    }
  }

  const resetCategory = () => {
    const defaults = defaultSettings()
    set(Object.fromEntries(category.keys.map((k) => [k, defaults[k]])) as Partial<SiteSettings>)
  }

  const { Section } = category
  const changedFromDefault = !same(pick(draft, category.keys), pick(defaultSettings(), category.keys))

  return (
    <div className="admin-section set-layout">
      <nav className="set-nav" aria-label="Categoriile setărilor">
        {categories.map((c) => {
          const Icon = c.icon
          const edited = !same(pick(draft, c.keys), pick(saved, c.keys))
          return (
            <a key={c.id} href={`#/admin?sectiune=setari&categorie=${c.id}`} aria-current={c.id === category.id ? 'page' : undefined}>
              <Icon size={18} aria-hidden={true} />
              <span>{c.title}</span>
              {edited && <i className="set-dot" title="Modificări nesalvate" />}
            </a>
          )
        })}
      </nav>

      <div className="set-main">
        <header className="cab-head">
          <div>
            <h2>{category.title}</h2>
            <p className="muted">{category.text}</p>
          </div>
          {changedFromDefault && (
            <button type="button" className="btn-link btn-icon" onClick={resetCategory}>
              <RotateCcw size={15} aria-hidden="true" /> Valorile inițiale
            </button>
          )}
        </header>

        <Section s={draft} set={set} />

        <div className={`set-savebar${dirty ? ' is-dirty' : ''}`}>
          <div className="set-savebar-text">
            {showProblems && errors.length > 0 ? (
              <ul className="field-error">
                {errors.slice(0, 4).map((e) => (
                  <li key={e}>{e}</li>
                ))}
                {errors.length > 4 && <li>și încă {errors.length - 4}.</li>}
              </ul>
            ) : message ? (
              <Notice kind={message.kind}>{message.text}</Notice>
            ) : (
              <span className="muted">{dirty ? 'Aveți modificări nesalvate.' : 'Toate modificările sunt salvate.'}</span>
            )}
          </div>
          <div className="set-savebar-actions">
            <button
              type="button"
              className="btn secondary"
              disabled={!dirty || busy}
              onClick={() => {
                setDraft(saved)
                setShowProblems(false)
              }}
            >
              Renunță
            </button>
            <button type="button" className="btn" disabled={!dirty || busy} onClick={() => void save()}>
              {busy ? 'Se salvează…' : 'Salvează'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
