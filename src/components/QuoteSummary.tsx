import { currency } from '../config/company'
import { approxPallets, formatMoney, formatUnitQty } from '../lib/format'
import type { Quote } from '../lib/types'

export function QuoteTotals({ quote }: { quote: Quote }) {
  return (
    <dl className="totals">
      <div className="grand">
        {/* pe ecran fără TVA (prețurile site-ului sunt fără TVA); TVA-ul apare pe factura proformă */}
        <dt>Total fără TVA</dt>
        <dd>
          {formatMoney(quote.netTotal)} {currency}
        </dd>
      </div>
    </dl>
  )
}

export function QuoteSummary({ quote }: { quote: Quote }) {
  return (
    <aside className="summary" aria-label="Rezumat comandă">
      <h3>Comanda dvs.</h3>
      {quote.lines.length === 0 ? (
        <p className="muted">Nu ați ales încă niciun element.</p>
      ) : (
        <ul className="summary-lines">
          {quote.lines.map((l, i) => (
            <li key={i}>
              <span>
                {l.description}
                <small className="muted">
                  {formatUnitQty(l.qty, l.unit)} ({approxPallets(l.pallets)}) · {l.details}
                </small>
              </span>
              <span>{formatMoney(l.total)}</span>
            </li>
          ))}
        </ul>
      )}
      <QuoteTotals quote={quote} />
    </aside>
  )
}
