// Catalogul și regulile de preț. Toate prețurile sunt FĂRĂ TVA, în EUR.
// Produsele sunt elementele lăditei din config/crate.ts, cu aceleași dimensiuni ca lădița 3D.
// ATENȚIE: prețurile și cantitățile pe palet sunt de test, de înlocuit cu cele reale.
import { crateElements } from './crate'
import type { CrateElement } from './crate'

export interface ProductDims {
  lengthMm: number
  widthMm: number
  thicknessMm: number
}

export interface StandardProduct {
  id: string
  name: string
  /** Dimensiuni afișate, în mm. */
  size: string
  /** Dimensiunile standard; dacă există, clientul le poate schimba în comandă (prețul urmează volumul). */
  dims?: ProductDims
  /** Lemnul dintr-o bucată (sau un set), în m³: din el se calculează cantitatea și prețul pe m³. */
  volumeM3: number
  unit: string
  price: number
  /** Prețul pe m³, când produsul se vinde după el (prețul bucății e calculat din el, rotunjit). */
  pricePerM3?: number
  /** Câte bucăți încap pe un palet. */
  piecesPerPallet: number
  /** Comanda minimă, în unități. */
  minQty: number
  /** Câte bucăți intră într-o lădiță (pentru elemente). */
  perCrate?: number
  /** Ce conține (pentru set). */
  contents?: string
  /**
   * Mărimile fixe ale aceluiași produs (ex. fundul asamblat 30 × 40 și 30 × 50): în comandă stau
   * pe același card, fiecare cu cantitatea ei. `label` e mărimea afișată pe card.
   */
  group?: { id: string; name: string; label: string }
  /** Se comandă pe bucată (ex. fundurile asamblate), nu în m³: cantitatea și prețul afișat sunt pe bucată. */
  byPiece?: boolean
  /** Încă nu se produce: apare cu „În curând”, fără preț, și nu se poate comanda. */
  comingSoon?: boolean
}

const dims = (length: number, width: number, thickness: number): ProductDims => ({
  lengthMm: length,
  widthMm: width,
  thicknessMm: thickness,
})
const element = (e: CrateElement) => dims(e.length, e.width, e.thickness)
/** Milimetrii cu virgulă la zecimale (2,5). */
export const formatMm = (n: number) => String(n).replace('.', ',')
export const formatDims = (d: ProductDims) => `${formatMm(d.lengthMm)} × ${formatMm(d.widthMm)} × ${formatMm(d.thicknessMm)}`
const { side, end, slat, cleat, post } = crateElements

/** Lădița reală, în mm (cea 3D din primul ecran are alte cote, din config/crate.ts). */
export const crateSize = { length: 500, width: 300, height: 120 }

const m3 = (d: ProductDims, count = 1) => (d.lengthMm * d.widthMm * d.thicknessMm * count) / 1e9

/**
 * Fundul asamblat: trei scânduri de fund (5 mm) bătute pe traverse (30 × 8 mm), în două mărimi fixe:
 * 30 × 40 cm cu 3 traverse și 30 × 50 cm cu 4. Aceeași construcție ca în pozele din tools/art.
 * Prețul e pe bucată, dat pentru fiecare mărime.
 * Bucățile pe palet sunt provizorii: cele ale fundului lădiței (580 × 390, 350 buc/palet), proporțional cu suprafața.
 */
const bottomRef = { area: slat.length * cleat.length, piecesPerPallet: 350 }
const SLAT_GAP_MM = 20
function assembledBottom(lengthMm: number, widthMm: number, cleats: number, price: number): StandardProduct {
  const ratio = (lengthMm * widthMm) / bottomRef.area
  const label = `${widthMm / 10} × ${lengthMm / 10} cm`
  const slatWidth = (widthMm - SLAT_GAP_MM * (slat.count - 1)) / slat.count
  return {
    id: `fund-asamblat-${widthMm / 10}x${lengthMm / 10}`,
    name: `Fund asamblat ${label}`,
    // fără înălțime: fundurile se aleg după mărime (30 × 40, 30 × 50)
    size: `${lengthMm} × ${widthMm}`,
    volumeM3: m3(dims(lengthMm, slatWidth, slat.thickness), slat.count) + m3(dims(widthMm, cleat.width, cleat.thickness), cleats),
    unit: 'buc',
    price,
    minQty: 50,
    piecesPerPallet: Math.floor(bottomRef.piecesPerPallet / ratio),
    perCrate: 1,
    contents: `${slat.count} scânduri de fund bătute pe ${cleats} traverse`,
    group: { id: 'fund-asamblat', name: 'Fund asamblat', label },
    byPiece: true,
  }
}

/** Prețul unei bucăți din prețul pe m³, cu 4 zecimale (bucățile mici costă sub un cent în plus sau în minus). */
export const piecePrice = (pricePerM3: number, volumeM3: number) => Math.round(pricePerM3 * volumeM3 * 1e4) / 1e4

type ProductInput = Omit<StandardProduct, 'size' | 'volumeM3' | 'price'> & { dims: ProductDims; volumeM3?: number } & (
  | { price: number; pricePerM3?: never }
  /** Prețul pe m³: din el se calculează prețul bucății. */
  | { pricePerM3: number; price?: never }
)
const product = ({ pricePerM3, price, ...p }: ProductInput): StandardProduct => {
  const volumeM3 = p.volumeM3 ?? m3(p.dims)
  return { ...p, size: formatDims(p.dims), volumeM3, pricePerM3, price: pricePerM3 !== undefined ? piecePrice(pricePerM3, volumeM3) : price! }
}

export const standardProducts: StandardProduct[] = [
  // dimensiunile reale ale elementelor (lădița 3D din primul ecran are alte cote, din config/crate.ts)
  product({ id: 'laterala', name: 'Laterală lungă', dims: dims(495, 90, 4), unit: 'buc', pricePerM3: 275, minQty: 100, piecesPerPallet: 6000, perCrate: side.count }),
  product({ id: 'capat', name: 'Laterală scurtă', dims: dims(285, 90, 4), unit: 'buc', pricePerM3: 275, minQty: 100, piecesPerPallet: 9000, perCrate: end.count }),
  assembledBottom(400, 300, 3, 0.125),
  assembledBottom(500, 300, 4, 0.145),
  product({ id: 'fund', name: 'Scândură de fund', dims: dims(495, 95, 2.5), unit: 'buc', pricePerM3: 295, minQty: 100, piecesPerPallet: 2500, perCrate: slat.count }),
  product({ id: 'traversa', name: 'Traversă', dims: dims(294, 28, 4), unit: 'buc', pricePerM3: 330, minQty: 100, piecesPerPallet: 8500, perCrate: cleat.count }),
  // secțiunea e un triunghi dreptunghic: jumătate din pătratul de 33 × 33
  product({ id: 'montant', name: 'Montant de colț triunghiular', dims: dims(1000, 33, 33), volumeM3: m3(dims(1000, 33, 33)) / 2, unit: 'buc', price: 0.08, minQty: 200, piecesPerPallet: 14000, perCrate: post.count, comingSoon: true }),
  {
    id: 'set-lada',
    name: 'Set ladă completă (nemontată)',
    size: `${crateSize.length} × ${crateSize.width} × ${crateSize.height}`,
    unit: 'set',
    price: 1.69,
    minQty: 10,
    piecesPerPallet: 400,
    comingSoon: true,
    volumeM3: [side, end, slat, cleat].reduce((sum, e) => sum + m3(element(e), e.count), 0) + m3(element(post), post.count) / 2,
    contents: `${side.count} laterale lungi, ${end.count} laterale scurte, ${slat.count} scânduri de fund, ${cleat.count} traverse, ${post.count} montanți`,
  },
]

export interface WoodType {
  id: string
  name: string
  /** Preț material pe m³. */
  pricePerM3: number
}

export const woodTypes: WoodType[] = [
  { id: 'plop', name: 'Plop', pricePerM3: 210 },
  { id: 'pin', name: 'Pin', pricePerM3: 260 },
  { id: 'molid', name: 'Molid', pricePerM3: 280 },
  { id: 'fag', name: 'Fag', pricePerM3: 445 },
]

export interface Finish {
  id: string
  name: string
  /** Majorare procentuală aplicată costului materialului. */
  surchargePct: number
}

export const finishes: Finish[] = [
  { id: 'slefuit', name: 'Șlefuire', surchargePct: 0.15 },
  { id: 'ispm15', name: 'Tratament termic ISPM 15', surchargePct: 0.1 },
  { id: 'tesit', name: 'Muchii teșite', surchargePct: 0.08 },
]

export const customRules = {
  /** Cost fix de debitare pe bucată. */
  cutFeePerPiece: 0.04,
  /** Prețul minim al unei bucăți personalizate. */
  minPiecePrice: 0.08,
  minQty: 10,
  limitsMm: {
    length: { min: 50, max: 2000 },
    width: { min: 20, max: 500 },
    thickness: { min: 2, max: 50 },
  },
}

/** Reducere în funcție de valoarea totală a produselor (fără TVA). */
export const volumeDiscounts = [
  { minSubtotal: 2500, pct: 0.1 },
  { minSubtotal: 1000, pct: 0.05 },
]

export const deliveryRules = {
  /** null = tariful nu e stabilit încă; livrarea nu intră în total și se discută separat. */
  fee: null as number | null,
  /** Peste această valoare (produse, fără TVA), livrarea e gratuită. */
  freeFrom: 750,
}

/**
 * Paletul folosit pentru estimarea numărului de paleți la elementele personalizate
 * (EUR 1200 × 800, încărcat până la înălțimea dată).
 */
export const palletRules = {
  lengthMm: 1200,
  widthMm: 800,
  loadHeightMm: 1000,
  /** Cât din volum e efectiv ocupat de lemn (stivuire, distanțiere). */
  fillFactor: 0.85,
}
