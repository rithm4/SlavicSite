import { Apple, ArrowRight, Factory, Ship } from 'lucide-react'
import palletImage from '../assets/art/pallet-strapped.webp'
import crateImage from '../assets/products/set-lada.webp'
import { finishes, woodTypes } from '../config/catalog'
import { company } from '../config/company'
import { crateElements } from '../config/crate'
import { t } from '../config/texts'
import { HeroFacts, PageHero } from '../components/site/PageHero'
import { SectionHead } from '../components/site/SectionHead'
import { Steps } from '../components/site/Steps'
import { href } from '../lib/useRoute'

// De completat când le avem de la firmă: anul fondării, capacitatea lunară, suprafața secției,
// echipamentele și fotografii reale din producție (în locul randărilor de mai jos).

const clientIcons = [Apple, Ship, Factory]

const elementCount = Object.values(crateElements).reduce((n, e) => n + e.count, 0)

// se citesc la afișare: speciile, finisajele și textele le poate schimba adminul
function clients() {
  return clientIcons.map((icon, i) => ({ icon, title: t(`despre.client${i + 1}.titlu`), text: t(`despre.client${i + 1}.text`) }))
}

function processSteps() {
  const finishNames = finishes
    .filter((f) => f.id !== 'ispm15')
    .map((f) => f.name.toLowerCase())
    .join(' și ')
  const vars = { specii: woodTypes.map((w) => w.name.toLowerCase()).join(', '), finisaje: finishNames }
  return [1, 2, 3, 4].map((n) => ({ title: t(`despre.pas${n}.titlu`), text: t(`despre.pas${n}.text`, vars) }))
}

export function AboutPage() {
  return (
    <>
      <PageHero
        title={t('despre.hero.titlu')}
        aside={
          <HeroFacts
            items={[
              { label: t('despre.fapt1'), value: t('despre.fapt1.valoare') },
              { label: t('despre.fapt2'), value: t('despre.fapt2.valoare') },
              { label: t('despre.fapt3'), value: t('despre.fapt3.valoare') },
            ]}
          />
        }
      >
        {t('despre.hero.text')}
      </PageHero>

      <section className="band">
        <div className="container two-col about-intro">
          <div className="prose reveal">
            <span className="eyebrow">{t('despre.intro.eticheta')}</span>
            <h2>{t('despre.intro.titlu')}</h2>
            <p>{t('despre.intro.p1', { firma: company.name })}</p>
            <p>{t('despre.intro.p2')}</p>
          </div>

          <div className="about-visual reveal">
            <figure className="about-shot is-main">
              <img src={crateImage} width={1080} height={630} alt="Lădiță montată din elementele EUROVYPCUC" loading="lazy" decoding="async" />
              <figcaption>{t('despre.poza1', { elemente: elementCount })}</figcaption>
            </figure>
            <div className="about-note">
              <strong>{t('despre.nota.titlu')}</strong>
              <span>{t('despre.nota.text')}</span>
            </div>
            <figure className="about-shot">
              <img src={palletImage} width={1080} height={630} alt="Elemente stivuite și legate pe palet" loading="lazy" decoding="async" />
              <figcaption>{t('despre.poza2')}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="band band-alt">
        <div className="container">
          <SectionHead eyebrow={t('despre.proces.eticheta')} title={t('despre.proces.titlu')} text={t('despre.proces.text')} />
          <Steps items={processSteps()} />
        </div>
      </section>

      <section className="band band-alt">
        <div className="container">
          <SectionHead eyebrow={t('despre.clienti.eticheta')} title={t('despre.clienti.titlu')} />
          <div className="feature-grid three">
            {clients().map(({ icon: Icon, ...c }) => (
              <div key={c.title} className="feature reveal">
                <span className="icon-tile">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container">
          <div className="cta-inner reveal">
            <div>
              <h2>{t('despre.cta.titlu')}</h2>
              <p>{t('despre.cta.text')}</p>
            </div>
            <a className="btn btn-lg btn-light btn-icon" href={href('comanda')}>
              {t('despre.cta.buton')}
              <ArrowRight size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
