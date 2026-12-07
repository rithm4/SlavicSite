import {
  customRules,
  deliveryRules,
  finishes,
  formatDims,
  palletRules,
  standardProducts,
  volumeDiscounts,
  woodTypes,
} from '../config/catalog'
import type { ProductDims, StandardProduct } from '../config/catalog'
import { billing } from '../config/company'
import { formatUnitQty } from './format'
import type { CustomItem, OrderDraft, Quote, QuoteLine } from './types'

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

const volume = (d: ProductDims) => d.lengthMm * d.widthMm * d.thicknessMm
const sameDims = (a: ProductDims, b: ProductDims) =>
  a.lengthMm === b.lengthMm && a.widthMm === b.widthMm && a.thicknessMm === b.thicknessMm

/**
 * Produsul din catalog cu dimensiunile alese de client. La alte dimensiuni prețul urmează volumul
 * (de două ori mai mult lemn, de două ori prețul), la fel și câte bucăți încap pe un palet.
 */
export function sizedProduct(product: StandardProduct, draft: Pick<OrderDraft, 'sizes'>) {
  const chosen = product.dims ? draft.sizes?.[product.id] : undefined
  if (!product.dims || !chosen || sameDims(chosen, product.dims)) {
    const { dims, size, price, piecesPerPallet, volumeM3 } = product
    return { dims, size, price, piecesPerPallet, volumeM3, changed: false }
  }
  const ratio = volume(chosen) / volume(product.dims)
  return {
    dims: chosen,
    size: formatDims(chosen),
    volumeM3: product.volumeM3 * ratio,
    // la catalog prețul urmează volumul (același preț pe m³); 4 zecimale, ca la bucățile standard
    price: ratio > 0 ? Math.round(product.price * ratio * 1e4) / 1e4 : 0,
    piecesPerPallet: ratio > 0 ? Math.max(1, Math.floor(product.piecesPerPallet / ratio)) : product.piecesPerPallet,
    changed: true,
  }
}

/** Eroarea pentru dimensiunile schimbate ale unui produs din catalog, sau null dacă sunt bune. */
export function validateDims(d: ProductDims, widthOptions?: number[]): string | null {
  const { limitsMm } = customRules
  const widthError = widthOptionsError(d.widthMm, widthOptions)
  if (widthError) return widthError
  const checks: [number, { min: number; max: number }, string][] = [
    [d.lengthMm, limitsMm.length, 'Lungimea'],
    // cu lățimi la alegere, contează doar lista
    ...(widthOptions?.length ? [] : [[d.widthMm, limitsMm.width, 'Lățimea'] as [number, { min: number; max: number }, string]]),
    [d.thicknessMm, limitsMm.thickness, 'Grosimea'],
  ]
  for (const [value, { min, max }, label] of checks) {
    if (!Number.isFinite(value) || value < min || value > max) return `${label} trebuie să fie între ${min} și ${max} mm.`
  }
  return null
}

/** Eroarea când lățimea nu e una dintre cele la alegere (fără listă, orice lățime trece aici). */
function widthOptionsError(width: number, options?: number[]): string | null {
  if (!options?.length || options.includes(width)) return null
  return `Lățimea se alege dintre: ${options.join(', ')} mm.`
}

/** Comanda are piese pe dimensiunile clientului (elemente la comandă sau produse cu dimensiuni schimbate). */
export function hasCustomSizes(draft: OrderDraft): boolean {
  return (
    draft.custom.length > 0 ||
    standardProducts.some((p) => (draft.standard[p.id] ?? 0) > 0 && sizedProduct(p, draft).changed)
  )
}

export function customUnitPrice(item: CustomItem): number {
  const wood = woodTypes.find((w) => w.id === item.woodId)
  if (!wood) return 0
  const volumeM3 = (item.lengthMm * item.widthMm * item.thicknessMm) / 1e9
  const material = volumeM3 * wood.pricePerM3
  const surcharge = finishes
    .filter((f) => item.finishIds.includes(f.id))
    .reduce((sum, f) => sum + f.surchargePct, 0)
  const price = material * (1 + surcharge) + customRules.cutFeePerPiece
  return round2(Math.max(customRules.minPiecePrice, price))
}

/** Returnează mesajul de eroare pentru un element personalizat sau null dacă e valid. */
export function validateCustomItem(item: CustomItem): string | null {
  const { limitsMm, minQty, widthOptionsMm } = customRules
  const widthError = widthOptionsError(item.widthMm, widthOptionsMm)
  if (widthError) return widthError
  const checks: [number, { min: number; max: number }, string][] = [
    [item.lengthMm, limitsMm.length, 'Lungimea'],
    ...(widthOptionsMm.length ? [] : [[item.widthMm, limitsMm.width, 'Lățimea'] as [number, { min: number; max: number }, string]]),
    [item.thicknessMm, limitsMm.thickness, 'Grosimea'],
  ]
  for (const [value, { min, max }, label] of checks) {
    if (!Number.isFinite(value) || value < min || value > max) {
      return `${label} trebuie să fie între ${min} și ${max} mm.`
    }
  }
  if (!Number.isInteger(item.qty) || item.qty < minQty) {
    return `Cantitatea minimă este ${minQty} buc.`
  }
  if (!woodTypes.some((w) => w.id === item.woodId)) return 'Alegeți tipul de lemn.'
  return null
}

export function computeQuote(draft: OrderDraft): Quote {
  const lines: QuoteLine[] = []
  let totalPieces = 0

  for (const product of standardProducts) {
    const qty = draft.standard[product.id] ?? 0
    // produsele „în curând” nu se pot comanda, chiar dacă au rămas într-o ciornă veche
    if (qty <= 0 || product.comingSoon) continue
    const sized = sizedProduct(product, draft)
    if (sized.changed && sized.dims && validateDims(sized.dims, product.widthOptions)) continue
    totalPieces += qty
    const details = sized.changed ? `${sized.size} mm, dimensiuni la cerere` : `${sized.size} mm`
    if (product.pricePerM3 !== undefined) {
      // vândut la m³: cantitatea și prețul în m³ (1 m³ × 275 = 275,00), bucățile doar la detalii.
      // Pe bucată, prețul rotunjit (0,0489) × bucățile ar da câțiva cenți în minus sau în plus.
      const volume = Math.round(qty * sized.volumeM3 * 1000) / 1000
      lines.push({
        description: product.name,
        details: `${details}, ${formatUnitQty(qty, product.unit)}`,
        unit: 'm³',
        qty: volume,
        unitPrice: product.pricePerM3,
        pallets: qty / sized.piecesPerPallet,
        total: round2(volume * product.pricePerM3),
      })
      continue
    }
    lines.push({
      description: product.name,
      details,
      unit: product.unit,
      qty,
      unitPrice: sized.price,
      pallets: qty / sized.piecesPerPallet,
      total: round2(sized.price * qty),
    })
  }

  for (const item of draft.custom) {
    if (validateCustomItem(item)) continue
    const unitPrice = customUnitPrice(item)
    const wood = woodTypes.find((w) => w.id === item.woodId)!
    const finishNames = finishes.filter((f) => item.finishIds.includes(f.id)).map((f) => f.name)
    totalPieces += item.qty
    lines.push({
      description: item.name.trim() || 'Element personalizat',
      details: [
        `${item.lengthMm} × ${item.widthMm} × ${item.thicknessMm} mm`,
        wood.name,
        ...finishNames,
      ].join(', '),
      unit: 'buc',
      qty: item.qty,
      unitPrice,
      pallets: item.qty / customPiecesPerPallet(item),
      total: round2(unitPrice * item.qty),
    })
  }

  const productsSubtotal = round2(lines.reduce((s, l) => s + l.total, 0))
  const discountPct = volumeDiscounts.find((d) => productsSubtotal >= d.minSubtotal)?.pct ?? 0
  const discount = round2(productsSubtotal * discountPct)
  const deliveryFee =
    deliveryRules.fee !== null &&
    draft.deliveryMethod === 'delivery' &&
    productsSubtotal > 0 &&
    productsSubtotal < deliveryRules.freeFrom
      ? deliveryRules.fee
      : 0
  const netTotal = round2(productsSubtotal - discount + deliveryFee)
  const vat = round2(netTotal * billing.vatRate)

  return {
    lines,
    productsSubtotal,
    discountPct,
    discount,
    deliveryFee,
    netTotal,
    vat,
    total: round2(netTotal + vat),
    totalPieces,
    totalPallets: Math.ceil(round2(lines.reduce((s, l) => s + l.pallets, 0))),
  }
}

/** Estimare: câte bucăți de dimensiunile date încap pe un palet. */
export function customPiecesPerPallet(item: Pick<CustomItem, 'lengthMm' | 'widthMm' | 'thicknessMm'>): number {
  const pieceVolume = item.lengthMm * item.widthMm * item.thicknessMm
  if (pieceVolume <= 0) return 1
  const { lengthMm, widthMm, loadHeightMm, fillFactor } = palletRules
  return Math.max(1, Math.floor((lengthMm * widthMm * loadHeightMm * fillFactor) / pieceVolume))
}
