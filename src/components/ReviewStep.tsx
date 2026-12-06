import { deliveryRules } from '../config/catalog'
import { currency } from '../config/company'
import { formatDateRo, fromIsoDate } from '../lib/dates'
import { approxPallets, formatMoney, formatPallets, formatUnitPrice, formatUnitQty } from '../lib/format'
import { QuoteTotals } from './QuoteSummary'
import type { StepProps } from './stepProps'

export function ReviewStep({ draft, quote }: StepProps) {
  const c = draft.client
  return (
    <div className="step">
      <header className="step-head">
        <h2>Verificați comanda</h2>
        <p className="hint">Dacă totul e corect, generați factura proformă. PDF-ul se descarcă automat.</p>
      </header>

      <table className="review-table">
        <thead>
          <tr>
            <th>Denumire</th>
            <th className="num">Cantitate</th>
            <th className="num">Paleți</th>
            <th className="num">Preț ({currency})</th>
            <th className="num">Suma ({currency})</th>
          </tr>
        </thead>
        <tbody>
          {quote.lines.map((l, i) => (
            <tr key={i}>
              <td className="name">
                {l.description}
                <small className="muted">{l.details}</small>
              </td>
              <td className="num" data-label="Cantitate">
                {formatUnitQty(l.qty, l.unit)}
              </td>
              <td className="num" data-label="Paleți">
                {approxPallets(l.pallets)}
              </td>
              <td className="num" data-label={`Preț, ${currency}`}>
                {formatUnitPrice(l.unitPrice)}
              </td>
              <td className="num strong" data-label={`Suma, ${currency}`}>
                {formatMoney(l.total)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <QuoteTotals quote={quote} />

      <div className="review-info">
        <div>
          <h3>{draft.deliveryMethod === 'delivery' ? 'Livrare' : 'Ridicare de la sediu'}</h3>
          <p>
            {draft.date && formatDateRo(fromIsoDate(draft.date))} · ≈ {formatPallets(quote.totalPallets)}
            {draft.deliveryMethod === 'delivery' && (
              <>
                <br />
                {draft.deliveryAddress}
                {deliveryRules.fee === null && <small className="muted"> · costul livrării se stabilește separat</small>}
              </>
            )}
          </p>
        </div>
        <div>
          <h3>Cumpărător</h3>
          <p>
            {c.name}, CUI {c.cui}
            {c.regCom && <>, {c.regCom}</>}
            <br />
            {c.contactPerson && <>{c.contactPerson} · </>}
            {c.phone} · {c.email}
          </p>
        </div>
      </div>
    </div>
  )
}
