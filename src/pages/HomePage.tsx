import { ArrowRight, ArrowUpRight, FileText, Layers } from 'lucide-react'
import { useRef } from 'react'
import type { ComponentType } from 'react'
import { crateSize, standardProducts } from '../config/catalog'
import { crateElements } from '../config/crate'
import { currency } from '../config/company'
import { t } from '../config/texts'
import { Carousel } from '../components/site/Carousel'
import { AvailabilityCard } from '../components/site/AvailabilityCard'
import { CrateAssembly } from '../components/site/crate/CrateAssembly'
import { DimensionsArt, InvoiceArt, PalletArt, SetArt } from '../components/site/Illustrations'
import { ProductCard } from '../components/site/ProductCard'
import { SectionHead } from '../components/site/SectionHead'
import { Steps } from '../components/site/Steps'
import { formatMoney } from '../lib/format'
import { useHeroPin } from '../lib/useHeroPin'
import { href, orderHref } from '../lib/useRoute'

const elementCount = Object.values(crateElements).reduce((n, e) => n + e.count, 0)

// ce nu apare în cardurile de sus (textele se citesc la afișare: le poate schimba adminul)
const advantageArt: ComponentType[] = [InvoiceArt, DimensionsArt, SetArt, PalletArt]

function advantages() {
  return advantageArt.map((art, i) => ({
    art,
    title: t(`acasa.avantaj${i + 1}.titlu`),
    text: t(`acasa.avantaj${i + 1}.text`, { elemente: elementCount }),
  }))
}

function steps() {
  return [1, 2, 3, 4].map((n) => ({ title: t(`acasa.pas${n}.titlu`), text: t(`acasa.pas${n}.text`) }))
}

export function HomePage() {
  const crateSet = standardProducts.find((p) => p.id.startsWith('set'))
  const heroRef = useRef<HTMLElement>(null)
  useHeroPin(heroRef)
  return (
    <>
      {/* primul ecran stă pe loc cât se asamblează lădița (vezi useHeroPin) */}
      {/* pe ecran lat: titlul în stânga, lădița în dreapta, banda cu repere dedesubt */}
      <section className="hero hero-split" ref={heroRef}>
        <div className="hero-pin">
          <div className="container">
            <div className="hero-top">
              <div>
                <p className="kicker">{t('acasa.hero.kicker')}</p>
                <h1>{t('acasa.hero.titlu')}</h1>
              </div>
              <div className="hero-side">
                <p className="hero-lead">{t('acasa.hero.text')}</p>
                <div className="hero-actions">
                  <a className="btn btn-lg btn-icon" href={href('comanda')}>
                    {t('acasa.hero.buton1')}
                    <ArrowRight size={18} aria-hidden="true" />
                  </a>
                  <a className="btn btn-lg btn-outline" href={href('produse')}>
                    {t('acasa.hero.buton2')}
                  </a>
                </div>
              </div>
            </div>

            <div className="hero-bento-track">
              <div className="hero-bento">
                <figure className="hb-card hb-image">
                  <CrateAssembly />
                  {crateSet && (
                    // banda de sub lădiță: ce e, cât costă și, la un clic, comanda cu setul deja adăugat (sau catalogul, cât setul e „în curând”)
                    <figcaption>
                      <a className="hb-caption" href={crateSet.comingSoon ? href('produse') : orderHref(crateSet.id)}>
                        <span className="hb-caption-text">
                          <strong>{t('acasa.set.titlu')}</strong>
                          <small>
                            {t('acasa.set.detalii', { lungime: crateSize.length, latime: crateSize.width, elemente: elementCount })}
                            <span className="hide-sm">{t('acasa.set.detaliiLat')}</span>
                          </small>
                        </span>
                        {crateSet.comingSoon ? (
                          <span className="soon-badge">În curând</span>
                        ) : (
                          <span className="hb-caption-price">
                            {formatMoney(crateSet.price)} {currency}
                            <small>/ {crateSet.unit}</small>
                          </span>
                        )}
                        <ArrowRight className="hb-caption-go" size={18} aria-hidden="true" />
                      </a>
                    </figcaption>
                  )}
                </figure>

                {/* calendarul cu zilele libere (lat) și două carduri cu repere: iconiță sus, jos titlul și ce înseamnă */}
                <ul className="hero-cards">
                  <li className="hc-wide">
                    <AvailabilityCard />
                  </li>
                  <li>
                    <a className="hc-card" href={href('produse')}>
                      <span className="hc-icon" aria-hidden="true">
                        <Layers size={20} />
                      </span>
                      <ArrowUpRight className="hc-go" size={18} aria-hidden="true" />
                      <span className="hc-text">
                        <strong>{t('acasa.card1.titlu', { numar: standardProducts.length })}</strong>
                        <span>{t('acasa.card1.text')}</span>
                      </span>
                    </a>
                  </li>
                  <li>
                    <a className="hc-card is-dark" href={href('comanda')}>
                      <span className="hc-icon" aria-hidden="true">
                        <FileText size={20} />
                      </span>
                      <span className="hc-go is-round" aria-hidden="true">
                        <ArrowRight size={18} />
                      </span>
                      <span className="hc-text">
                        <strong>{t('acasa.card2.titlu')}</strong>
                        <span>{t('acasa.card2.text')}</span>
                      </span>
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="container">
          <SectionHead
            eyebrow={t('acasa.avantaje.eticheta')}
            title={t('acasa.avantaje.titlu')}
            text={t('acasa.avantaje.text')}
            action={
              <a className="btn-link btn-icon" href={href('despre')}>
                {t('acasa.avantaje.link')}
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            }
          />
          <Carousel className="why-bento">
            {advantages().map(({ art: Art, title, text }) => (
              <article key={title} className="why-card reveal">
                <div className="why-art">
                  <Art />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </Carousel>
        </div>
      </section>

      <section className="band">
        <div className="container">
          <SectionHead
            eyebrow={t('acasa.catalog.eticheta')}
            title={t('acasa.catalog.titlu')}
            text={t('acasa.catalog.text')}
            action={
              <a className="btn-link btn-icon" href={href('produse')}>
                {t('acasa.catalog.link')}
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            }
          />
          <Carousel className="product-grid">
            {standardProducts.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Carousel>
        </div>
      </section>

      <section className="band">
        <div className="container">
          <SectionHead
            eyebrow={t('acasa.proces.eticheta')}
            title={t('acasa.proces.titlu')}
            text={t('acasa.proces.text')}
            action={
              <a className="btn-link btn-icon" href={href('comanda')}>
                {t('acasa.proces.link')}
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            }
          />
          <Steps items={steps()} />
        </div>
      </section>

      <section className="cta-band">
        <div className="container">
          <div className="cta-inner reveal">
            <div>
              <h2>{t('acasa.cta.titlu')}</h2>
              <p>{t('acasa.cta.text')}</p>
            </div>
            <a className="btn btn-lg btn-light btn-icon" href={href('comanda')}>
              {t('acasa.cta.buton')}
              <ArrowRight size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
