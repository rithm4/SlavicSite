import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { ContactForm } from '../components/site/ContactForm'
import { CopyButton } from '../components/site/CopyButton'
import { PageHero } from '../components/site/PageHero'
import { company } from '../config/company'
import { t } from '../config/texts'
import { formatIban } from '../lib/format'

export function ContactPage() {
  const tel = company.phone.replace(/\s/g, '')
  const weekdays = company.hours[0]
  const requisites: { label: string; value: string; shown?: string; copy?: boolean }[] = [
    { label: 'Denumire', value: company.name },
    { label: 'CUI', value: company.cui, copy: true },
    { label: 'Reg. Com.', value: company.regCom, copy: true },
    { label: 'Banca', value: company.bank.name },
    { label: 'SWIFT', value: company.bank.code, copy: true },
    { label: 'IBAN', value: company.bank.iban, shown: formatIban(company.bank.iban), copy: true },
  ]
  return (
    <>
      <PageHero title={t('contacte.hero.titlu')}>{t('contacte.hero.text')}</PageHero>

      <section className="band band-tight">
        <div className="container contact-grid">
          <a className="contact-card reveal" href={`tel:${tel}`}>
            <span className="contact-head">
              <Phone className="contact-icon" size={20} aria-hidden="true" />
              <span className="contact-label">{t('contacte.telefon')}</span>
            </span>
            <strong>{company.phone}</strong>
            <span className="contact-sub">
              {weekdays.days}, {weekdays.time}
            </span>
          </a>
          <a className="contact-card reveal" href={`mailto:${company.email}`}>
            <span className="contact-head">
              <Mail className="contact-icon" size={20} aria-hidden="true" />
              <span className="contact-label">{t('contacte.email')}</span>
            </span>
            <strong>{company.email}</strong>
            <span className="contact-sub">{t('contacte.email.text')}</span>
          </a>
          <div className="contact-card reveal">
            <span className="contact-head">
              <MapPin className="contact-icon" size={20} aria-hidden="true" />
              <span className="contact-label">{t('contacte.adresa')}</span>
            </span>
            <strong>{company.address}</strong>
            <span className="contact-sub">{t('contacte.adresa.text')}</span>
          </div>
          <div className="contact-card reveal">
            <span className="contact-head">
              <Clock className="contact-icon" size={20} aria-hidden="true" />
              <span className="contact-label">{t('contacte.program')}</span>
            </span>
            <ul className="price-list">
              {company.hours.map((h) => (
                <li key={h.days}>
                  <span>{h.days}</span>
                  <span className="muted">{h.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="container">
          <iframe
            className="map reveal"
            title={`Harta: ${company.address}`}
            src={`https://maps.google.com/maps?q=${encodeURIComponent(company.mapQuery)}&z=${company.mapZoom}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      <section className="band band-alt">
        <div className="container contact-bottom">
          <ContactForm />

          <div className="requisites">
            <h2>{t('contacte.facturare.titlu')}</h2>
            <p className="muted">{t('contacte.facturare.text')}</p>
            <dl className="req-list">
              {requisites.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>
                    <span>{r.shown ?? r.value}</span>
                    {r.copy && <CopyButton value={r.value} label={r.label} />}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  )
}
