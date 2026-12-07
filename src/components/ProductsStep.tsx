import { Check, ChevronDown, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { customRules, formatMm, standardProducts } from '../config/catalog'
import type { ProductDims, StandardProduct } from '../config/catalog'
import { currency } from '../config/company'
import { formatQty, formatUnitPrice, formatUnitQty } from '../lib/format'
import { sizedProduct, validateDims } from '../lib/pricing'
import { productPhoto } from '../lib/productPhotos'
import { QtyInput } from './QtyInput'
import type { StepProps } from './stepProps'

/** Produsele de pe un card: unul singur sau mărimile fixe ale aceluiași produs (ex. fundul asamblat). */
interface Card {
  key: string
  name: string
  items: StandardProduct[]
}

function cardsOf(products: StandardProduct[]): Card[] {
  const cards: Card[] = []
  for (const p of products) {
    const card = p.group && cards.find((c) => c.key === p.group!.id)
    if (card) card.items.push(p)
    else cards.push({ key: p.group?.id ?? p.id, name: p.group?.name ?? p.name, items: [p] })
  }
  return cards
}

/** O dimensiune în mm: acceptă zecimale cu virgulă sau punct (2,5), rotunjite la 0,1 mm. */
function DimInput({ label, invalid, value, onChange }: { label: string; invalid: boolean; value: number; onChange: (mm: number) => void }) {
  // ce scrie clientul, cât timp scrie: așa „2,” rămâne în câmp până termină numărul
  const [typing, setTyping] = useState<string | null>(null)
  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      aria-label={label}
      aria-invalid={invalid}
      value={typing ?? (value ? formatMm(value) : '')}
      onChange={(e) => {
        const text = e.target.value.replace(/[^\d.,]/g, '')
        setTyping(text)
        const mm = Number(text.replace(',', '.'))
        if (Number.isFinite(mm)) onChange(Math.round(Math.max(0, mm) * 10) / 10)
      }}
      onBlur={() => setTyping(null)}
    />
  )
}

/** Lățimea aleasă dintr-o listă fixă (setată în admin), cu lista în stilul site-ului, nu cea a sistemului. */
function WidthPicker({ label, invalid, value, options, onChange }: { label: string; invalid: boolean; value: number; options: number[]; onChange: (mm: number) => void }) {
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState(0)
  const root = useRef<HTMLSpanElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])
  const show = () => {
    setHover(Math.max(0, options.indexOf(value)))
    setOpen(true)
  }
  const pick = (mm: number) => {
    onChange(mm)
    setOpen(false)
    button.current?.focus()
  }
  return (
    <span className="width-picker" ref={root}>
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={invalid || !options.includes(value)}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            if (!open) return show()
            const step = e.key === 'ArrowDown' ? 1 : -1
            setHover((h) => (h + step + options.length) % options.length)
          } else if (open && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            pick(options[hover])
          } else if (e.key === 'Escape') setOpen(false)
        }}
      >
        {formatMm(value)}
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <ul role="listbox" aria-label={label}>
          {options.map((mm, i) => (
            <li
              key={mm}
              role="option"
              aria-selected={mm === value}
              className={i === hover ? 'is-hover' : undefined}
              onPointerEnter={() => setHover(i)}
              onClick={() => pick(mm)}
            >
              {formatMm(mm)} mm
              {mm === value && <Check size={14} aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </span>
  )
}

/** Pasul 1: produsele din catalog, cu dimensiunile editabile și cantitatea în m³ (fundurile, în bucăți). */
export function ProductsStep({ draft, update }: StepProps) {
  // produsele vin din setări (adminul le poate schimba), deci cardurile se fac la desenare
  const cards = cardsOf(standardProducts)
  // la cardurile cu mai multe mărimi: mărimea aleasă (poza și cantitatea afișate sunt ale ei)
  const [chosen, setChosen] = useState<Record<string, string>>({})

  // Cantitatea se scrie în m³. Când se schimbă dimensiunile, rămân m³ scriși și se recalculează bucățile
  // (nu invers). Volumul de pornire se ține minte cât timp se scrie, ca valorile intermediare (ex. „6” din „600”)
  // să nu strice calculul.
  const m3Basis = useRef<Record<string, number>>({})

  const setQty = (id: string, qty: number) => {
    delete m3Basis.current[id]
    const standard = { ...draft.standard }
    if (qty > 0) standard[id] = qty
    else delete standard[id]
    update({ standard })
  }

  /** Noile dimensiuni (sau cele standard), cu bucățile recalculate ca să rămână aceiași m³. */
  const applySizes = (p: StandardProduct, dims: ProductDims | null) => {
    const sizes = { ...draft.sizes }
    if (dims) sizes[p.id] = dims
    else delete sizes[p.id]
    const qty = draft.standard[p.id] ?? 0
    if (qty <= 0 || p.byPiece) return update({ sizes })
    const basis = (m3Basis.current[p.id] ??= qty * sizedProduct(p, draft).volumeM3)
    const volume = sizedProduct(p, { sizes }).volumeM3
    if (!(volume > 0)) return update({ sizes })
    update({ sizes, standard: { ...draft.standard, [p.id]: Math.max(1, Math.round(basis / volume)) } })
  }

  // dimensiunile schimbate se păstrează doar cât diferă de cele standard
  const setDim = (p: StandardProduct, key: keyof ProductDims, value: number) => {
    if (!p.dims) return
    const next = { ...(draft.sizes?.[p.id] ?? p.dims), [key]: value }
    const same = (Object.keys(p.dims) as (keyof ProductDims)[]).every((k) => next[k] === p.dims![k])
    applySizes(p, same ? null : next)
  }
  const resetDims = (p: StandardProduct) => applySizes(p, null)

  const { limitsMm } = customRules
  const dimFields: [keyof ProductDims, string, { min: number; max: number }][] = [
    ['lengthMm', 'Lungime', limitsMm.length],
    ['widthMm', 'Lățime', limitsMm.width],
    ['thicknessMm', 'Grosime', limitsMm.thickness],
  ]

  /** Cantitatea unui produs, cu eroarea de cantitate minimă dedesubt. */
  const quantity = (p: StandardProduct, dimsError: string | null) => {
    const qty = draft.standard[p.id] ?? 0
    const sized = sizedProduct(p, draft)
    const tooLow = qty > 0 && !dimsError && qty < p.minQty
    return {
      input: (
        <QtyInput
          qty={qty}
          piecesPerPallet={sized.piecesPerPallet}
          volumeM3={sized.volumeM3}
          unit={p.byPiece ? 'piece' : draft.qtyUnit}
          pieceStep={p.minQty}
          pieceLabel={p.unit}
          label={`${p.name} ${sized.size}`}
          invalid={tooLow}
          onChange={(pieces) => setQty(p.id, pieces)}
        />
      ),
      error: tooLow ? `Cantitatea minimă este ${formatUnitQty(p.minQty, p.unit)}.` : null,
    }
  }

  return (
    <div className="step">
      <div className="step-title-row">
        <h2 className="step-title">Ce doriți să comandați?</h2>
      </div>

      <ul className="order-cards">
        {cards.map(({ key, name, items }) => {
          const hasQty = (p: StandardProduct) => (draft.standard[p.id] ?? 0) > 0
          // mărimea afișată: cea aleasă, altfel prima comandată, altfel prima
          const first = items.find((p) => p.id === chosen[key]) ?? items.find(hasQty) ?? items[0]
          const selected = items.some(hasQty)
          const photo = productPhoto(first.id)
          const sized = sizedProduct(first, draft)
          const dimsError = sized.changed && sized.dims ? validateDims(sized.dims, first.widthOptions) : null
          // pe bucată: prețul bucății; altfel prețul pe m³
          const price = first.byPiece
            ? `${formatUnitPrice(first.price)} ${currency}/${first.unit}`
            : `${formatQty(first.pricePerM3 ?? (sized.volumeM3 > 0 ? Math.round(sized.price / sized.volumeM3) : 0))} ${currency}/m³`
          return (
            // card: poza sus, apoi numele cu prețul, dimensiunile și cantitatea
            <li className={`order-card${selected ? ' is-selected' : ''}${first.comingSoon ? ' is-soon' : ''}`} key={key}>
              {photo && (
                <div className="oc-photo">
                  <img src={photo} width={1080} height={630} alt="" loading="lazy" decoding="async" />
                </div>
              )}
              <div className="oc-body">
                <div className="oc-head">
                  <h3>{name}</h3>
                  {first.comingSoon ? <span className="soon-badge">În curând</span> : <span className="oc-price">{price}</span>}
                </div>

                {first.comingSoon ? (
                  // încă nu se produce: doar mărimea, fără câmpuri de completat
                  <span className="oc-size">{first.size} mm</span>
                ) : (
                <>

                {items.length > 1 && (
                  // mărimi fixe: alegerea schimbă poza, prețul și cantitatea de dedesubt; fiecare își păstrează cantitatea
                  <div className="oc-sizes" role="radiogroup" aria-label={`${name}: mărimea`}>
                    {items.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={p.id === first.id}
                        className={p.id === first.id ? 'is-active' : ''}
                        onClick={() => setChosen({ ...chosen, [key]: p.id })}
                      >
                        {p.group!.label}
                        {hasQty(p) && <small>{formatUnitQty(draft.standard[p.id], p.unit)}</small>}
                      </button>
                    ))}
                  </div>
                )}
                <>
                    {sized.dims ? (
                      // dimensiunile se pot schimba; prețul și bucățile pe palet se recalculează după volum
                      <div className={`dims-edit${sized.changed ? ' is-changed' : ''}`}>
                        {dimFields.map(([dim, label, limits], i) => (
                          <span className="dims-part" key={dim}>
                            {i > 0 && <span aria-hidden="true">×</span>}
                            {dim === 'widthMm' && first.widthOptions ? (
                              // lățimea se alege dintre cele setate în admin
<WidthPicker
                                label={`${first.name}: lățimea, în mm`}
                                invalid={!!dimsError}
                                value={sized.dims!.widthMm}
                                options={first.widthOptions}
                                onChange={(mm) => setDim(first, 'widthMm', mm)}
                              />
                            ) : (
                              <DimInput
                                label={`${first.name}: ${label.toLowerCase()}, în mm (${limits.min}–${limits.max})`}
                                invalid={!!dimsError}
                                value={sized.dims![dim]}
                                onChange={(v) => setDim(first, dim, v)}
                              />
                            )}
                          </span>
                        ))}
                        <span className="dims-unit">mm</span>
                        {sized.changed && (
                          <button type="button" className="dims-reset" onClick={() => resetDims(first)}>
                            <RotateCcw size={13} aria-hidden="true" />
                            Standard {first.size}
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="oc-size">{first.size} mm</span>
                    )}

                    {(() => {
                      const q = quantity(first, dimsError)
                      return (
                        <>
                          <div className="oc-qty">{q.input}</div>
                          {dimsError && <p className="field-error">{dimsError}</p>}
                          {q.error && <p className="field-error">{q.error}</p>}
                        </>
                      )
                    })()}
                </>
                </>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
