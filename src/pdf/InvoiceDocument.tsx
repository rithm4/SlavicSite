import { Document, Font, Image, Page, StyleSheet, Text, View, pdf } from '@react-pdf/renderer'
import { addDays } from 'date-fns'
import logoMark from '../assets/logo-mark.png'
import { deliveryRules } from '../config/catalog'
import { company, currency, invoiceValidityDays, vatRate } from '../config/company'
import { formatDateRo, fromIsoDate } from '../lib/dates'
import { formatIban, formatMoney, formatQty, formatUnitPrice } from '../lib/format'
import { round2 } from '../lib/pricing'
import type { SavedOrder } from '../lib/types'

// Fontul implicit din PDF nu are diacritice (ș, ț, ă) — folosim Roboto.
Font.register({
  family: 'Roboto',
  fonts: [
    { src: `${import.meta.env.BASE_URL}fonts/Roboto-Regular.ttf` },
    { src: `${import.meta.env.BASE_URL}fonts/Roboto-Bold.ttf`, fontWeight: 'bold' },
  ],
})
Font.registerHyphenationCallback((word) => [word])

// Aspectul urmează facturile firmei: titlul sus, furnizorul și clientul pe două coloane,
// tabelul cu antet închis, TVA pe fiecare rând, logo-ul ca filigran.
const DARK = '#3d3d3d'
const MUTED = '#555'
const LINE = '#d9d9d9'

const s = StyleSheet.create({
  page: { fontFamily: 'Roboto', fontSize: 9, paddingTop: 36, paddingBottom: 56, paddingHorizontal: 32, color: '#222', lineHeight: 1.45 },
  watermark: { position: 'absolute', top: 128, left: 0, right: 0, alignItems: 'center' },
  watermarkLogo: { width: 250, opacity: 0.22 },
  watermarkText: { marginTop: 8, fontSize: 60, fontWeight: 'bold', letterSpacing: 8, color: '#a050d0', opacity: 0.16 },
  title: { fontSize: 14, marginBottom: 6 },
  parties: { flexDirection: 'row', marginTop: 30, marginBottom: 18 },
  supplier: { width: '60%', paddingRight: 24 },
  client: { width: '40%' },
  partyLabel: { fontSize: 11, color: MUTED },
  partyName: { fontSize: 13, marginBottom: 8 },
  bold: { fontWeight: 'bold' },
  vatNote: { textAlign: 'right', marginBottom: 8 },
  tableHead: { flexDirection: 'row', backgroundColor: DARK, color: '#fff', paddingVertical: 5 },
  row: { flexDirection: 'row', paddingVertical: 4 },
  cNr: { width: 20, paddingHorizontal: 4, textAlign: 'right' },
  cName: { flex: 1, paddingHorizontal: 6 },
  cUm: { width: 34, paddingHorizontal: 4, textAlign: 'center' },
  cQty: { width: 54, paddingHorizontal: 4, textAlign: 'right' },
  cPrice: { width: 62, paddingHorizontal: 4, textAlign: 'right' },
  cValue: { width: 66, paddingHorizontal: 4, textAlign: 'right' },
  cVat: { width: 56, paddingHorizontal: 4, textAlign: 'right' },
  cTotal: { width: 68, paddingHorizontal: 4, textAlign: 'right' },
  sumRow: { flexDirection: 'row', marginTop: 14, paddingTop: 5, borderTop: `0.5pt solid ${LINE}` },
  grand: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12, fontWeight: 'bold', fontSize: 10 },
  info: { marginTop: 22 },
  account: { marginTop: 22 },
  declPage: { fontSize: 11, lineHeight: 1.55 },
  declTitle: { textAlign: 'center', marginBottom: 14 },
  declPara: { marginBottom: 12 },
  legal: { position: 'absolute', bottom: 28, left: 32, right: 32, fontSize: 8.5, fontWeight: 'bold', textAlign: 'center' },
})

/** Un rând din tabel: produs, reducere sau livrare, cu TVA-ul lui. */
interface Row {
  name: string
  details?: string
  unit: string
  qty?: number
  unitPrice?: number
  value: number
  vat: number
}

function rowsOf({ quote }: SavedOrder): Row[] {
  const rows: Omit<Row, 'vat'>[] = quote.lines.map((l) => ({
    name: l.description,
    details: l.details,
    unit: l.unit.toUpperCase(),
    qty: l.qty,
    unitPrice: l.unitPrice,
    value: l.total,
  }))
  if (quote.discount > 0) rows.push({ name: `Reducere de volum ${Math.round(quote.discountPct * 100)}%`, unit: '', value: -quote.discount })
  if (quote.deliveryFee > 0) rows.push({ name: 'Transport', unit: '', value: quote.deliveryFee })
  // TVA pe fiecare rând; diferența de rotunjire merge pe ultimul, ca suma să fie exact TVA-ul comenzii
  const withVat = rows.map((r) => ({ ...r, vat: round2(r.value * vatRate) }))
  const diff = round2(quote.vat - withVat.reduce((sum, r) => sum + r.vat, 0))
  if (withVat.length && diff) withVat[withVat.length - 1].vat = round2(withVat[withVat.length - 1].vat + diff)
  return withVat
}

/** Filigranul: logo-ul și numele firmei, foarte deschise, pe fiecare pagină. */
function Watermark() {
  return (
    <View style={s.watermark} fixed>
      <Image src={logoMark} style={s.watermarkLogo} />
      <Text style={s.watermarkText}>EUROVYPCUC</Text>
    </View>
  )
}

function InvoiceDocument({ order }: { order: SavedOrder }) {
  const { draft, quote } = order
  const issued = new Date(order.issuedAt)
  const due = addDays(issued, invoiceValidityDays)
  const client = draft.client
  const rows = rowsOf(order)

  return (
    <Document title={`Factură proformă ${order.number}`} author={company.name}>
      <Page size="A4" style={s.page}>
        <Watermark />

        <Text style={s.title}>FACTURĂ PROFORMĂ {order.number}</Text>
        <Text>Data emitere: {formatDateRo(issued)}</Text>
        <Text>Data scadentă: {formatDateRo(due)}</Text>

        <View style={s.parties}>
          <View style={s.supplier}>
            <Text style={s.partyLabel}>Furnizor</Text>
            <Text style={s.partyName}>{company.name}</Text>
            <Text>
              <Text style={s.bold}>CUI: </Text>
              {company.cui}
            </Text>
            <Text>
              <Text style={s.bold}>Reg. Com.: </Text>
              {company.regCom}
            </Text>
            {company.legalAddress.map((line) => (
              <Text key={line}>{line}</Text>
            ))}
            {/* ca pe facturile firmei: banca pe un rând, contul dedesubt */}
            <Text>{company.bank.name.toUpperCase()}</Text>
            <Text>
              {company.bank.iban} SWIFT: {company.bank.code}
            </Text>
            <Text>{company.email}</Text>
            <Text>{company.phone}</Text>
          </View>
          <View style={s.client}>
            <Text style={s.partyLabel}>Client</Text>
            <Text style={s.partyName}>{client.name}</Text>
            {client.type === 'pj' && (
              <Text>
                <Text style={s.bold}>CUI: </Text>
                {client.cui}
              </Text>
            )}
            {client.regCom ? (
              <Text>
                <Text style={s.bold}>Reg. Com.: </Text>
                {client.regCom}
              </Text>
            ) : null}
            {client.address ? <Text>{client.address}</Text> : null}
            {client.contactPerson ? <Text>{client.contactPerson}</Text> : null}
            <Text>{client.email}</Text>
            <Text>{client.phone}</Text>
          </View>
        </View>

        <Text style={s.vatNote}>{company.vatNote}</Text>

        <View style={s.tableHead} fixed>
          <Text style={s.cNr}>#</Text>
          <Text style={s.cName}>Articol</Text>
          <Text style={s.cUm}>U.M.</Text>
          <Text style={s.cQty}>Cant.</Text>
          <Text style={s.cPrice}>Preț unitar</Text>
          <Text style={s.cValue}>Valoare</Text>
          <Text style={s.cVat}>TVA</Text>
          <Text style={s.cTotal}>Total</Text>
        </View>
        {rows.map((r, i) => (
          <View style={s.row} key={i} wrap={false}>
            <Text style={s.cNr}>{i + 1}</Text>
            <View style={s.cName}>
              <Text>{r.name}</Text>
              {r.details ? <Text style={{ color: MUTED, fontSize: 8 }}>{r.details}</Text> : null}
            </View>
            <Text style={s.cUm}>{r.unit}</Text>
            <Text style={s.cQty}>{r.qty !== undefined ? formatQty(r.qty) : ''}</Text>
            <Text style={s.cPrice}>{r.unitPrice !== undefined ? formatUnitPrice(r.unitPrice) : ''}</Text>
            <Text style={s.cValue}>{formatMoney(r.value)}</Text>
            <Text style={s.cVat}>{formatMoney(r.vat)}</Text>
            <Text style={s.cTotal}>{formatMoney(round2(r.value + r.vat))}</Text>
          </View>
        ))}

        <View wrap={false}>
          <View style={s.sumRow}>
            <Text style={[s.cName, { textAlign: 'right' }]}>Total</Text>
            <Text style={s.cValue}>{formatMoney(quote.netTotal)}</Text>
            <Text style={s.cVat}>{formatMoney(quote.vat)}</Text>
            <Text style={s.cTotal}>{formatMoney(quote.total)}</Text>
          </View>
          <View style={s.grand}>
            <Text style={{ marginRight: 120 }}>TOTAL</Text>
            <Text>
              {formatMoney(quote.total)} {currency}
            </Text>
          </View>
        </View>

        {/* ce nu e pe o factură obișnuită, dar trebuie știut pentru comandă */}
        <View style={s.info} wrap={false}>
          <Text>
            {draft.deliveryMethod === 'delivery' ? 'Livrare' : 'Ridicare de la sediu'}:{' '}
            {draft.date ? formatDateRo(fromIsoDate(draft.date)) : '—'}
            {draft.deliveryMethod === 'delivery'
              ? `, ${draft.deliveryAddress}${deliveryRules.fee === null ? ' (costul transportului se stabilește separat)' : ''}`
              : ''}
          </Text>
          {client.notes ? <Text>Mențiuni: {client.notes}</Text> : null}
          <Text>Detalii plată: proformă nr. {order.number}. Producția începe după confirmarea plății.</Text>
        </View>


        {/* contul pentru plată, jos, ca pe facturile firmei */}
        <View style={s.account} wrap={false}>
          <Text>{company.bank.name}</Text>
          <Text>
            {company.name} {formatIban(company.bank.iban)} / SWIFT: {company.bank.code}
          </Text>
        </View>

        <Text style={s.legal} fixed>
          Factura circulă fără semnătură și ștampilă cf. art. V, alin. (2) din Ordonanța nr. 17/2015 și art. 319 alin. (29)
          din Legea nr. 227/2015 privind Codul fiscal.
        </Text>
      </Page>

      {/* pagina 2: declarația de conformitate, ca pe facturile firmei */}
      <Page size="A4" style={[s.page, s.declPage]}>
        <Watermark />
        <Text style={s.declTitle}>DECLARAȚIE DE CONFORMITATE</Text>
        <Text style={s.declPara}>
          Prin prezenta SC {company.name.replace(/ S\.R\.L\.$/, '')} SRL, punct de lucru {company.workplace}, înregistrată
          la Registrul Comerțului cu numărul de înregistrare {company.regCom}, cod fiscal {company.cui}, declară pe propria
          răspundere că produsele livrate sunt conforme cu legislația în vigoare din domeniul alimentar.
        </Text>
        <Text style={s.declPara}>Origine: România</Text>
        <Text style={s.declPara}>
          Produsele corespund standardelor de comercializare și nu pun în pericol viața, sănătatea, securitatea muncii, nu
          produc un impact negativ asupra mediului.
        </Text>
        <Text style={s.declPara}>Produsele au fost livrate cu mijloc de transport.</Text>
        <Text style={s.declPara}>Data: {formatDateRo(issued)}</Text>
        {/* semnătura și ștampila: deocamdată nu (imaginea ar fi publică în codul site-ului) */}
      </Page>
    </Document>
  )
}

export function renderInvoicePdf(order: SavedOrder): Promise<Blob> {
  return pdf(<InvoiceDocument order={order} />).toBlob()
}
