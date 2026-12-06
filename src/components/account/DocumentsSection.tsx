import { Download } from 'lucide-react'
import { useState } from 'react'
import { useAccount } from '../../lib/account'
import { downloadInvoice } from '../../lib/download'
import type { CabinetData } from './Cabinet'
import { Notice } from './shared'
import { dateOf, errorText, kindLabel, openDocument } from './util'

/** Numerele de comandă din titluri (EV-2026-0001) rămân întregi, nu se rup la cratimă pe ecranele înguste. */
function keepCodes(text: string) {
  return text.split(/([A-Z]{2,}-\d{4}-\d{3,})/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  )
}

export function DocumentsSection({ data }: { data: CabinetData }) {
  const { backend } = useAccount()
  const { orders, documents, loading } = data
  const [error, setError] = useState<string | null>(null)

  const run = (action: () => Promise<void>) => {
    setError(null)
    action().catch((e: unknown) => setError(errorText(e)))
  }

  return (
    <section className="cab-section">
      <header className="cab-head">
        <div>
          <h2>Documente</h2>
          <p className="muted">Facturile și certificatele le adăugăm noi, după plată și livrare.</p>
        </div>
      </header>
      {error && <Notice kind="error">{error}</Notice>}

      <div className="cab-block">
        <h3>Facturi și certificate</h3>
        {documents.length === 0 ? (
          <p className="muted">{loading ? 'Se încarcă…' : 'Deocamdată nu sunt documente.'}</p>
        ) : (
          <ul className="doc-list">
            {documents.map((d) => (
              <li key={d.id}>
                <span className="doc-kind">{kindLabel(d.kind)}</span>
                <span className="doc-name">
                  <strong>{keepCodes(d.title)}</strong>
                  <span className="muted">
                    {d.orderNumber && (
                      <>
                        Comanda <span className="nowrap">{d.orderNumber}</span> ·{' '}
                      </>
                    )}
                    {dateOf(d.createdAt)}
                  </span>
                </span>
                <button
                  type="button"
                  className="btn secondary btn-icon doc-get"
                  aria-label={`Descarcă: ${d.title}`}
                  onClick={() => backend && run(() => openDocument(backend, d))}
                >
                  <Download size={16} aria-hidden="true" />
                  <span>Descarcă</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="cab-block">
        <h3>Facturi proforme</h3>
        {orders.length === 0 ? (
          <p className="muted">{loading ? 'Se încarcă…' : 'Apar aici după prima comandă.'}</p>
        ) : (
          // eticheta de tip repetă titlul blocului; pe telefon o ascundem (vezi .doc-list.is-same-kind)
          <ul className="doc-list is-same-kind">
            {orders.map((o) => (
              <li key={o.id}>
                <span className="doc-kind">Factură proformă</span>
                <span className="doc-name">
                  <strong>Nr. {o.number}</strong>
                  <span className="muted">{dateOf(o.issuedAt)}</span>
                </span>
                <button
                  type="button"
                  className="btn secondary btn-icon doc-get"
                  aria-label={`Descarcă proforma ${o.number}`}
                  onClick={() => run(() => downloadInvoice(o))}
                >
                  <Download size={16} aria-hidden="true" />
                  <span>Descarcă</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
