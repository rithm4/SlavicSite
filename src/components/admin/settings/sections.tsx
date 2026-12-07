// Categoriile din Setări. Fiecare primește setările în lucru și schimbă doar partea ei.
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { baseProduct, formatDims, piecePrice } from '../../../config/catalog'
import type { ProductDims, ProductSetting, ProductStatus } from '../../../config/catalog'
import { currency } from '../../../config/company'
import { defaultText, textGroups } from '../../../config/texts'
import { formatDateRo, fromIsoDate } from '../../../lib/dates'
import { formatUnitPrice } from '../../../lib/format'
import { productPhoto } from '../../../lib/productPhotos'
import type { SiteSettings } from '../../../lib/siteSettings'
import { Block, MmOptions, NumField, PctField, TextField } from './inputs'

export interface SectionProps {
  s: SiteSettings
  set: (patch: Partial<SiteSettings>) => void
}

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

const statusLabels: Record<ProductStatus, string> = {
  activ: 'Activ',
  curand: 'În curând',
  ascuns: 'Ascuns',
}

const m3Of = (d: ProductDims) => (d.lengthMm * d.widthMm * d.thicknessMm) / 1e9

// ---------- Produse și prețuri ----------

export function ProductsSettings({ s, set }: SectionProps) {
  const [open, setOpen] = useState<string | null>(null)
  const products = s.products
  const update = (i: number, patch: Partial<ProductSetting>) =>
    set({ products: products.map((p, j) => (j === i ? { ...p, ...patch } : p)) })

  const add = () => {
    const id = `produs-${Date.now().toString(36)}`
    set({
      products: [
        ...products,
        {
          id,
          name: 'Produs nou',
          dims: { lengthMm: 500, widthMm: 100, thicknessMm: 5 },
          priceMode: 'm3',
          price: 275,
          minQty: 100,
          piecesPerPallet: 5000,
          status: 'ascuns',
          custom: true,
        },
      ],
    })
    setOpen(id)
  }

  return (
    <>
      <Block
        title="Produsele din catalog"
        text="Ordinea de aici e ordinea de pe site. Un produs „Ascuns” nu apare nicăieri; „În curând” apare fără preț și nu se poate comanda."
        actions={
          <button type="button" className="btn secondary btn-icon" onClick={add}>
            <Plus size={16} aria-hidden="true" /> Adaugă produs
          </button>
        }
      >
        <ul className="set-products">
          {products.map((p, i) => {
            const base = baseProduct(p.id)
            const hasDims = !!p.dims && (!base || !!base.dims)
            // montantul: secțiune triunghiulară, deci jumătate din volumul cutiei
            const shape = base?.dims ? base.volumeM3 / m3Of(base.dims) : 1
            const volume = hasDims && p.dims ? m3Of(p.dims) * shape : (base?.volumeM3 ?? 0)
            const unit = base?.unit ?? 'buc'
            const unitPrice = p.priceMode === 'm3' ? piecePrice(p.price, volume) : p.price
            const photo = productPhoto(p.id)
            return (
              <li key={p.id}>
                <details open={open === p.id} onToggle={(e) => e.currentTarget.open && setOpen(p.id)}>
                  <summary>
                    {photo ? <img src={photo} alt="" width={64} height={38} /> : <span className="set-thumb" aria-hidden="true" />}
                    <span className="set-product-name">
                      <strong>{p.name || 'Fără nume'}</strong>
                      <small className="muted">
                        {hasDims && p.dims ? `${formatDims(p.dims)} mm · ` : ''}
                        {p.priceMode === 'm3'
                          ? `${formatUnitPrice(p.price)} ${currency}/m³ (${formatUnitPrice(unitPrice)}/${unit})`
                          : `${formatUnitPrice(p.price)} ${currency}/${unit}`}
                      </small>
                    </span>
                    <span className={`set-status is-${p.status}`}>{statusLabels[p.status]}</span>
                  </summary>
                  <div className="set-product-body">
                    <div className="grid grid-3">
                      <TextField label="Denumirea" className="span-2" value={p.name} onChange={(name) => update(i, { name })} />
                      <label className="field">
                        <span>Pe site</span>
                        <select value={p.status} onChange={(e) => update(i, { status: e.target.value as ProductStatus })}>
                          {(Object.keys(statusLabels) as ProductStatus[]).map((st) => (
                            <option key={st} value={st}>
                              {statusLabels[st]}
                            </option>
                          ))}
                        </select>
                      </label>
                      {hasDims && p.dims && (
                        <>
                          <NumField
                            label="Lungime"
                            suffix="mm"
                            value={p.dims.lengthMm}
                            onChange={(n) => update(i, { dims: { ...p.dims!, lengthMm: n ?? 0 } })}
                          />
                          <NumField
                            label="Lățime"
                            suffix="mm"
                            value={p.dims.widthMm}
                            onChange={(n) => update(i, { dims: { ...p.dims!, widthMm: n ?? 0 } })}
                          />
                          <NumField
                            label="Grosime"
                            suffix="mm"
                            value={p.dims.thicknessMm}
                            onChange={(n) => update(i, { dims: { ...p.dims!, thicknessMm: n ?? 0 } })}
                          />
                          <MmOptions
                            label="Lățimi la alegere pentru client"
                            value={p.widthOptions ?? []}
                            onChange={(list) => update(i, { widthOptions: list.length ? list : undefined })}
                            hint={
                              (p.widthOptions?.length ?? 0) > 0
                                ? `Clientul alege lățimea din listă; lățimea standard (${String(p.dims.widthMm).replace('.', ',')} mm) e mereu inclusă.`
                                : 'Goală = clientul scrie orice lățime, între limitele de la Elemente la comandă.'
                            }
                          />
                        </>
                      )}
                      {hasDims && (
                        <label className="field">
                          <span>Prețul e pe</span>
                          <select
                            value={p.priceMode}
                            onChange={(e) => {
                              const priceMode = e.target.value as 'm3' | 'buc'
                              // la schimbare, prețul se convertește, ca produsul să coste la fel
                              const price =
                                priceMode === p.priceMode
                                  ? p.price
                                  : priceMode === 'buc'
                                    ? unitPrice
                                    : volume > 0
                                      ? Math.round((p.price / volume) * 100) / 100
                                      : p.price
                              update(i, { priceMode, price })
                            }}
                          >
                            <option value="m3">m³</option>
                            <option value="buc">bucată</option>
                          </select>
                        </label>
                      )}
                      <NumField
                        label={p.priceMode === 'm3' ? `Preț pe m³, fără TVA` : `Preț pe ${unit}, fără TVA`}
                        suffix={currency}
                        value={p.price}
                        hint={p.priceMode === 'm3' ? `O bucată: ${formatUnitPrice(unitPrice)} ${currency}` : undefined}
                        onChange={(n) => update(i, { price: n ?? 0 })}
                      />
                      <NumField label="Comandă minimă" suffix={unit} value={p.minQty} onChange={(n) => update(i, { minQty: n ?? 0 })} />
                      <NumField
                        label="Pe un palet"
                        suffix={unit}
                        value={p.piecesPerPallet}
                        onChange={(n) => update(i, { piecesPerPallet: n ?? 0 })}
                      />
                      <NumField
                        label="Într-o lădiță"
                        suffix={unit}
                        allowEmpty
                        placeholder="—"
                        value={p.perCrate ?? null}
                        hint="Gol: nu apare pe card."
                        onChange={(n) => update(i, { perCrate: n ?? undefined })}
                      />
                      <TextField
                        label="Conține"
                        className="span-2"
                        value={p.contents ?? ''}
                        placeholder="ex. 3 scânduri de fund bătute pe 3 traverse"
                        onChange={(contents) => update(i, { contents })}
                      />
                    </div>
                    <div className="set-row-actions">
                      <button type="button" className="btn-link btn-icon" disabled={i === 0} onClick={() => set({ products: move(products, i, i - 1) })}>
                        <ArrowUp size={16} aria-hidden="true" /> Mai sus
                      </button>
                      <button
                        type="button"
                        className="btn-link btn-icon"
                        disabled={i === products.length - 1}
                        onClick={() => set({ products: move(products, i, i + 1) })}
                      >
                        <ArrowDown size={16} aria-hidden="true" /> Mai jos
                      </button>
                      {p.custom ? (
                        <button
                          type="button"
                          className="btn-link danger btn-icon"
                          onClick={() => set({ products: products.filter((_, j) => j !== i) })}
                        >
                          <Trash2 size={16} aria-hidden="true" /> Șterge produsul
                        </button>
                      ) : (
                        <small className="muted">Produsele din catalogul inițial nu se șterg: le puteți ascunde.</small>
                      )}
                    </div>
                  </div>
                </details>
              </li>
            )
          })}
        </ul>
      </Block>

      <Block title="Lădița" text="Dimensiunile lădiței complete: apar la setul complet și în textele care pomenesc lădița.">
        <div className="grid grid-3">
          <NumField label="Lungime" suffix="mm" value={s.crate.length} onChange={(n) => set({ crate: { ...s.crate, length: n ?? 0 } })} />
          <NumField label="Lățime" suffix="mm" value={s.crate.width} onChange={(n) => set({ crate: { ...s.crate, width: n ?? 0 } })} />
          <NumField label="Înălțime" suffix="mm" value={s.crate.height} onChange={(n) => set({ crate: { ...s.crate, height: n ?? 0 } })} />
        </div>
      </Block>
    </>
  )
}

// ---------- Comenzi și factură ----------

export function OrdersSettings({ s, set }: SectionProps) {
  const discounts = s.discounts
  return (
    <>
      <Block title="Factura proformă">
        <div className="grid grid-3">
          <PctField label="Cota de TVA" value={s.billing.vatRate} onChange={(vatRate) => set({ billing: { ...s.billing, vatRate } })} />
          <NumField
            label="Valabilă"
            suffix="zile"
            value={s.billing.validityDays}
            onChange={(n) => set({ billing: { ...s.billing, validityDays: n ?? 0 } })}
          />
          <TextField
            label="Prefixul numărului"
            value={s.billing.prefix}
            hint={`ex. ${s.billing.prefix || 'EV'}-${new Date().getFullYear()}-0001`}
            onChange={(prefix) => set({ billing: { ...s.billing, prefix: prefix.trim().toUpperCase() } })}
          />
        </div>
      </Block>

      <Block title="Livrare">
        <div className="grid">
          <NumField
            label="Taxa de livrare"
            suffix={currency}
            allowEmpty
            placeholder="se stabilește separat"
            value={s.delivery.fee}
            hint="Gol: costul livrării se discută separat și nu intră în total."
            onChange={(fee) => set({ delivery: { ...s.delivery, fee } })}
          />
          <NumField
            label="Livrare gratuită de la"
            suffix={currency}
            value={s.delivery.freeFrom}
            hint="Valoarea produselor, fără TVA."
            onChange={(n) => set({ delivery: { ...s.delivery, freeFrom: n ?? 0 } })}
          />
        </div>
      </Block>

      <Block
        title="Reduceri de volum"
        text="Se aplică automat după valoarea produselor, fără TVA. Se ia cea mai mare reducere atinsă."
        actions={
          <button
            type="button"
            className="btn secondary btn-icon"
            onClick={() => set({ discounts: [...discounts, { minSubtotal: 5000, pct: 0.15 }] })}
          >
            <Plus size={16} aria-hidden="true" /> Adaugă prag
          </button>
        }
      >
        {discounts.length === 0 && <p className="muted">Nicio reducere.</p>}
        <ul className="set-rows">
          {discounts.map((d, i) => (
            <li key={i} className="grid grid-3">
              <NumField
                label="De la"
                suffix={currency}
                value={d.minSubtotal}
                onChange={(n) => set({ discounts: discounts.map((x, j) => (j === i ? { ...x, minSubtotal: n ?? 0 } : x)) })}
              />
              <PctField
                label="Reducere"
                value={d.pct}
                onChange={(pct) => set({ discounts: discounts.map((x, j) => (j === i ? { ...x, pct } : x)) })}
              />
              <RemoveButton label="Șterge pragul" onClick={() => set({ discounts: discounts.filter((_, j) => j !== i) })} />
            </li>
          ))}
        </ul>
      </Block>
    </>
  )
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="btn-link danger btn-icon set-remove" onClick={onClick}>
      <Trash2 size={16} aria-hidden="true" /> {label}
    </button>
  )
}

// ---------- Calendar ----------

export function CalendarSettings({ s, set }: SectionProps) {
  const c = s.calendar
  const setC = (patch: Partial<typeof c>) => set({ calendar: { ...c, ...patch } })
  const [day, setDay] = useState('')
  const holidays = [...s.holidays].sort()
  const today = new Date().toISOString().slice(0, 10)
  const upcoming = holidays.filter((d) => d >= today)
  const past = holidays.length - upcoming.length

  return (
    <>
      <Block title="Termene și capacitate" text="Zilele închise pe rând (revizie, inventar) se aleg din secțiunea Calendar a panoului.">
        <div className="grid grid-3">
          <NumField label="Termen minim" suffix="zile lucr." value={c.baseLeadDays} onChange={(n) => setC({ baseLeadDays: n ?? 0 })} />
          <NumField
            label="În plus pentru dimensiuni la cerere"
            suffix="zile"
            value={c.customLeadDays}
            onChange={(n) => setC({ customLeadDays: n ?? 0 })}
          />
          <NumField label="Comenzi pe zi, cel mult" value={c.maxOrdersPerDay} onChange={(n) => setC({ maxOrdersPerDay: n ?? 0 })} />
          <NumField
            label="Comandă mare: de la"
            suffix="buc"
            value={c.largeOrderPieces}
            onChange={(n) => setC({ largeOrderPieces: n ?? 0 })}
          />
          <NumField
            label="Comandă mare: zile în plus"
            suffix="zile"
            value={c.largeOrderLeadDays}
            onChange={(n) => setC({ largeOrderLeadDays: n ?? 0 })}
          />
          <NumField label="Cât înainte se poate alege" suffix="luni" value={c.maxMonthsAhead} onChange={(n) => setC({ maxMonthsAhead: n ?? 0 })} />
        </div>
      </Block>

      <Block title="Sărbători legale" text="În aceste zile nu se poate alege livrarea sau ridicarea. Paștele și Rusaliile se mută în fiecare an.">
        <form
          className="set-inline"
          onSubmit={(e) => {
            e.preventDefault()
            if (day && !s.holidays.includes(day)) set({ holidays: [...s.holidays, day].sort() })
            setDay('')
          }}
        >
          <label className="field">
            <span>Zi liberă</span>
            <input type="date" value={day} onChange={(e) => setDay(e.target.value)} />
          </label>
          <button type="submit" className="btn secondary btn-icon" disabled={!day}>
            <Plus size={16} aria-hidden="true" /> Adaugă
          </button>
        </form>
        <ul className="set-chips">
          {upcoming.map((d) => (
            <li key={d}>
              {formatDateRo(fromIsoDate(d))}
              <button type="button" aria-label={`Șterge ${d}`} onClick={() => set({ holidays: s.holidays.filter((x) => x !== d) })}>
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        {past > 0 && (
          <p className="muted">
            Plus {past} {past === 1 ? 'zi trecută' : 'zile trecute'}.{' '}
            <button type="button" className="btn-link" onClick={() => set({ holidays: upcoming })}>
              Șterge-le
            </button>
          </p>
        )}
      </Block>
    </>
  )
}

// ---------- Elemente la comandă ----------

export function CustomSettings({ s, set }: SectionProps) {
  const r = s.custom
  const setR = (patch: Partial<typeof r>) => set({ custom: { ...r, ...patch } })
  const limit = (key: keyof typeof r.limitsMm, edge: 'min' | 'max', n: number | null) =>
    setR({ limitsMm: { ...r.limitsMm, [key]: { ...r.limitsMm[key], [edge]: n ?? 0 } } })
  const names = { length: 'Lungime', width: 'Lățime', thickness: 'Grosime' } as const

  return (
    <>
      <Block
        title="Specii de lemn"
        text="Prețul materialului pe m³, fără TVA. Prețul unui element la comandă = lemnul × (1 + finisajele) + debitarea."
        actions={
          <button
            type="button"
            className="btn secondary btn-icon"
            onClick={() => set({ wood: [...s.wood, { id: `lemn-${Date.now().toString(36)}`, name: 'Specie nouă', pricePerM3: 300 }] })}
          >
            <Plus size={16} aria-hidden="true" /> Adaugă specie
          </button>
        }
      >
        <ul className="set-rows">
          {s.wood.map((w, i) => (
            <li key={w.id} className="grid grid-3">
              <TextField label="Specia" value={w.name} onChange={(name) => set({ wood: s.wood.map((x, j) => (j === i ? { ...x, name } : x)) })} />
              <NumField
                label="Preț pe m³"
                suffix={currency}
                value={w.pricePerM3}
                onChange={(n) => set({ wood: s.wood.map((x, j) => (j === i ? { ...x, pricePerM3: n ?? 0 } : x)) })}
              />
              {s.wood.length > 1 && <RemoveButton label="Șterge" onClick={() => set({ wood: s.wood.filter((_, j) => j !== i) })} />}
            </li>
          ))}
        </ul>
      </Block>

      <Block
        title="Finisaje"
        text="Majorare din prețul lemnului."
        actions={
          <button
            type="button"
            className="btn secondary btn-icon"
            onClick={() => set({ finishes: [...s.finishes, { id: `finisaj-${Date.now().toString(36)}`, name: 'Finisaj nou', surchargePct: 0.1 }] })}
          >
            <Plus size={16} aria-hidden="true" /> Adaugă finisaj
          </button>
        }
      >
        <ul className="set-rows">
          {s.finishes.map((f, i) => (
            <li key={f.id} className="grid grid-3">
              <TextField label="Finisajul" value={f.name} onChange={(name) => set({ finishes: s.finishes.map((x, j) => (j === i ? { ...x, name } : x)) })} />
              <PctField
                label="Majorare"
                value={f.surchargePct}
                onChange={(surchargePct) => set({ finishes: s.finishes.map((x, j) => (j === i ? { ...x, surchargePct } : x)) })}
              />
              <RemoveButton label="Șterge" onClick={() => set({ finishes: s.finishes.filter((_, j) => j !== i) })} />
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Reguli">
        <div className="grid grid-3">
          <NumField label="Debitare, pe bucată" suffix={currency} value={r.cutFeePerPiece} onChange={(n) => setR({ cutFeePerPiece: n ?? 0 })} />
          <NumField label="Preț minim pe bucată" suffix={currency} value={r.minPiecePrice} onChange={(n) => setR({ minPiecePrice: n ?? 0 })} />
          <NumField label="Comandă minimă" suffix="buc" value={r.minQty} onChange={(n) => setR({ minQty: n ?? 0 })} />
        </div>
      </Block>

      <Block title="Dimensiuni permise" text="Se aplică și când clientul schimbă dimensiunile unui produs din catalog.">
        <div className="grid grid-3">
          {(Object.keys(names) as (keyof typeof names)[]).map((key) => (
            <div key={key} className="set-pair">
              <NumField label={`${names[key]} minimă`} suffix="mm" value={r.limitsMm[key].min} onChange={(n) => limit(key, 'min', n)} />
              <NumField label={`${names[key]} maximă`} suffix="mm" value={r.limitsMm[key].max} onChange={(n) => limit(key, 'max', n)} />
            </div>
          ))}
        </div>
        <MmOptions
          label="Lățimi la alegere pentru elementele la comandă"
          value={r.widthOptionsMm}
          onChange={(widthOptionsMm) => setR({ widthOptionsMm })}
          hint={
            r.widthOptionsMm.length > 0
              ? 'Clientul alege lățimea din listă (lățimea minimă și maximă nu mai contează).'
              : 'Goală = clientul scrie orice lățime între minim și maxim. Pentru produsele din catalog, lista se pune la fiecare produs.'
          }
        />
      </Block>
    </>
  )
}

// ---------- Firma ----------

export function CompanySettings({ s, set }: SectionProps) {
  const c = s.company
  const setC = (patch: Partial<typeof c>) => set({ company: { ...c, ...patch } })
  return (
    <>
      <Block title="Datele firmei" text="Apar pe factura proformă, în declarația de conformitate, în subsol și pe pagina de contacte.">
        <div className="grid">
          <TextField label="Denumirea" className="span-2" value={c.name} onChange={(name) => setC({ name })} />
          <TextField label="CUI (cod fiscal)" value={c.cui} onChange={(cui) => setC({ cui })} />
          <TextField label="Nr. Reg. Com." value={c.regCom} onChange={(regCom) => setC({ regCom })} />
          <TextField
            label="Sediul social"
            className="span-2"
            long
            value={c.legalAddress.join('\n')}
            hint="Pe factură, câte un rând."
            onChange={(v) => setC({ legalAddress: v.split('\n') })}
          />
          <TextField
            label="Punctul de lucru (de aici se ridică marfa)"
            className="span-2"
            value={c.address}
            onChange={(address) => setC({ address })}
          />
          <TextField
            label="Punctul de lucru, în declarația de conformitate"
            className="span-2"
            value={c.workplace}
            onChange={(workplace) => setC({ workplace })}
          />
          <TextField label="Regimul de TVA (pe factură)" value={c.vatNote} onChange={(vatNote) => setC({ vatNote })} />
          <TextField label="Adresa pe hartă" value={c.mapQuery} hint="Ce caută harta de pe pagina de contacte." onChange={(mapQuery) => setC({ mapQuery })} />
        </div>
      </Block>

      <Block title="Contact">
        <div className="grid">
          <TextField label="Telefon" value={c.phone} onChange={(phone) => setC({ phone })} />
          <TextField label="E-mail" value={c.email} onChange={(email) => setC({ email })} />
        </div>
      </Block>

      <Block title="Contul bancar" text="Pe factura proformă, pe pagina de contacte și în subsol.">
        <div className="grid">
          <TextField label="Banca" className="span-2" value={c.bank.name} onChange={(name) => setC({ bank: { ...c.bank, name } })} />
          <TextField
            label="IBAN"
            value={c.bank.iban}
            onChange={(iban) => setC({ bank: { ...c.bank, iban: iban.replace(/\s+/g, '').toUpperCase() } })}
          />
          <TextField label="Cod SWIFT / BIC" value={c.bank.code} onChange={(code) => setC({ bank: { ...c.bank, code: code.trim().toUpperCase() } })} />
        </div>
      </Block>

      <Block
        title="Programul de lucru"
        actions={
          <button type="button" className="btn secondary btn-icon" onClick={() => setC({ hours: [...c.hours, { days: '', time: '' }] })}>
            <Plus size={16} aria-hidden="true" /> Adaugă rând
          </button>
        }
      >
        <ul className="set-rows">
          {c.hours.map((h, i) => (
            <li key={i} className="grid grid-3">
              <TextField
                label="Zilele"
                value={h.days}
                placeholder="Luni – Vineri"
                onChange={(days) => setC({ hours: c.hours.map((x, j) => (j === i ? { ...x, days } : x)) })}
              />
              <TextField
                label="Orele"
                value={h.time}
                placeholder="08:00 – 17:00"
                onChange={(time) => setC({ hours: c.hours.map((x, j) => (j === i ? { ...x, time } : x)) })}
              />
              <RemoveButton label="Șterge" onClick={() => setC({ hours: c.hours.filter((_, j) => j !== i) })} />
            </li>
          ))}
        </ul>
      </Block>
    </>
  )
}

// ---------- Texte ----------

export function TextsSettings({ s, set }: SectionProps) {
  const [group, setGroup] = useState(textGroups[0]?.id ?? '')
  const [query, setQuery] = useState('')
  const changedIn = (id: string) => textGroups.find((g) => g.id === id)!.items.filter((d) => s.texts[d.key] !== undefined).length

  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return textGroups.find((g) => g.id === group)?.items ?? []
    return textGroups
      .flatMap((g) => g.items)
      .filter((d) => [d.label, d.default, s.texts[d.key] ?? ''].some((v) => v.toLowerCase().includes(q)))
  }, [group, query, s.texts])

  const setText = (key: string, value: string) => {
    const texts = { ...s.texts }
    if (value === defaultText(key)) delete texts[key]
    else texts[key] = value
    set({ texts })
  }

  return (
    <Block title="Textele paginilor" text="Ce scrieți aici înlocuiește textul de pe site. Un câmp lăsat gol revine la textul inițial.">
      <div className="set-texts-tools">
        <div className="chips" role="group" aria-label="Pagina">
          {textGroups.map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={!query && group === g.id}
              onClick={() => {
                setGroup(g.id)
                setQuery('')
              }}
            >
              {g.title}
              {changedIn(g.id) > 0 && <span>{changedIn(g.id)}</span>}
            </button>
          ))}
        </div>
        <input type="search" placeholder="Caută un text…" aria-label="Caută un text" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {items.length === 0 && <p className="muted">Niciun text găsit.</p>}
      <ul className="set-texts">
        {items.map((d) => {
          const changed = s.texts[d.key] !== undefined
          return (
            <li key={d.key} className={changed ? 'is-changed' : ''}>
              <TextField
                label={d.label}
                long={d.long}
                value={s.texts[d.key] ?? d.default}
                placeholder={d.default}
                onChange={(v) => setText(d.key, v)}
              />
              {changed && (
                <button type="button" className="btn-link btn-icon" onClick={() => setText(d.key, d.default)}>
                  <RotateCcw size={14} aria-hidden="true" /> Textul inițial
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </Block>
  )
}
