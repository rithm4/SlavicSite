import { ArrowRight } from 'lucide-react'
import { PageHero } from '../components/site/PageHero'
import { t } from '../config/texts'
import { href, type Route } from '../lib/useRoute'

const routes: Route[] = ['produse', 'comanda', 'contacte']

/** Textele se citesc la afișare: le poate schimba adminul. */
const links = () =>
  routes.map((route, i) => ({ route, title: t(`altele.404.link${i + 1}.titlu`), text: t(`altele.404.link${i + 1}.text`) }))

/** Pentru o adresă greșită (ex. un link vechi): explică și oferă drumuri mai departe. */
export function NotFoundPage() {
  return (
    <>
      <PageHero title={t('altele.404.titlu')}>{t('altele.404.text')}</PageHero>
      <section className="band">
        <div className="container">
          <ul className="link-cards">
            {links().map((l) => (
              <li key={l.route}>
                <a href={href(l.route)}>
                  <strong>{l.title}</strong>
                  <span>{l.text}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
