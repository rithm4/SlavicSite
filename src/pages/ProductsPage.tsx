import { ArrowRight, Paintbrush, Percent, TreeDeciduous } from 'lucide-react'
import { crateSize, customRules, finishes, standardProducts, volumeDiscounts, woodTypes } from '../config/catalog'
import { currency } from '../config/company'
import { t } from '../config/texts'
import { HeroFacts, PageHero } from '../components/site/PageHero'
import { ProductCard } from '../components/site/ProductCard'
import { SectionHead } from '../components/site/SectionHead'
import { formatMoney, formatUnitPrice } from '../lib/format'
import { href } from '../lib/useRoute'

const pct = (n: number) => `${Math.round(n * 100)}%`

export function ProductsPage() {
  const limits = customRules.limitsMm
  const cheapest = Math.min(...standardProducts.filter((p) => p.unit === 'buc').map((p) => p.price))
  const specs = [
    [t('produse.personalizat.lungime'), `${limits.length.min}–${limits.length.max} mm`],
    [
      t('produse.personalizat.latime'),
      customRules.widthOptionsMm.length
        ? `${[...customRules.widthOptionsMm].sort((a, b) => b - a).join(', ')} mm`
        : `${limits.width.min}–${limits.width.max} mm`,
    ],
    [t('produse.personalizat.grosime'), `${limits.thickness.min}–${limits.thickness.max} mm`],
    [t('produse.personalizat.minim'), `${customRules.minQty} buc`],
  ]
  return (
    <>
      <PageHero
        title={t('produse.hero.titlu')}
        aside={
          <HeroFacts
            items={[
              { label: t('produse.fapt1'), value: `${formatUnitPrice(cheapest)} ${currency}/buc` },
              { label: t('produse.fapt2'), value: woodTypes.length },
              { label: t('produse.fapt3'), value: t('produse.fapt3.valoare') },
            ]}
          />
        }
      >
        {t('produse.hero.text')}
      </PageHero>

      <section className="band">
        <div className="container">
          <SectionHead
            title={t('produse.catalog.titlu')}
            text={t('produse.catalog.text', { lungime: crateSize.length, latime: crateSize.width, moneda: currency })}
          />
          <div className="product-grid cols-3">
            {standardProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="band band-alt">
        <div className="container two-col">
          <div className="reveal">
            <span className="eyebrow">{t('produse.personalizat.eticheta')}</span>
            <h2>{t('produse.personalizat.titlu')}</h2>
            <p>{t('produse.personalizat.text')}</p>
            <dl className="spec-table">
              {specs.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <a className="btn btn-lg btn-icon" href={href('comanda')}>
              {t('produse.personalizat.buton')}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>

          <div className="info-cards">
            <div className="info-card reveal">
              <h3 className="card-title">
                <TreeDeciduous size={18} aria-hidden="true" />
                {t('produse.lemn.titlu')}
              </h3>
              <ul className="price-list">
                {woodTypes.map((w) => (
                  <li key={w.id}>
                    <span>{w.name}</span>
                    <span className="muted">
                      {formatMoney(w.pricePerM3)} {currency}/m³
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="info-card reveal">
              <h3 className="card-title">
                <Paintbrush size={18} aria-hidden="true" />
                {t('produse.finisaje.titlu')}
              </h3>
              <ul className="price-list">
                {finishes.map((f) => (
                  <li key={f.id}>
                    <span>{f.name}</span>
                    <span className="muted">+{pct(f.surchargePct)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="info-card reveal">
              <h3 className="card-title">
                <Percent size={18} aria-hidden="true" />
                {t('produse.reduceri.titlu')}
              </h3>
              <ul className="price-list">
                {[...volumeDiscounts].reverse().map((d) => (
                  <li key={d.minSubtotal}>
                    <span>{t('produse.reduceri.rand', { suma: formatMoney(d.minSubtotal), moneda: currency })}</span>
                    <span className="muted">−{pct(d.pct)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
