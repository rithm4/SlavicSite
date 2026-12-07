import { Landmark, Mail, MapPin, Phone } from 'lucide-react'
import { company, currency } from '../../config/company'
import { t } from '../../config/texts'
import { href, navItems } from '../../lib/useRoute'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Logo light />
          <p className="footer-lead">{t('subsol.text')}</p>
        </div>

        <div>
          <h2 className="footer-title">{t('subsol.navigare')}</h2>
          <ul>
            {navItems.map((item) => (
              <li key={item.route}>
                <a href={href(item.route)}>{item.label}</a>
              </li>
            ))}
            <li>
              <a href={href('comanda')}>{t('subsol.comanda')}</a>
            </li>
            <li>
              <a href={href('cont')}>{t('subsol.cont')}</a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="footer-title">{t('subsol.contacte')}</h2>
          <ul className="icon-list">
            <li>
              <Phone size={16} aria-hidden="true" />
              <a href={`tel:${company.phone.replace(/\s/g, '')}`}>{company.phone}</a>
            </li>
            <li>
              <Mail size={16} aria-hidden="true" />
              <a href={`mailto:${company.email}`}>{company.email}</a>
            </li>
            <li>
              <MapPin size={16} aria-hidden="true" />
              <span>{company.address}</span>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="footer-title">{t('subsol.firma')}</h2>
          <ul className="icon-list">
            <li>
              <Landmark size={16} aria-hidden="true" />
              <span>
                {company.name}
                <br />
                CUI {company.cui}
                <br />
                Reg. Com. {company.regCom}
                <br />
                {company.bank.name}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>
          © {new Date().getFullYear()} {company.name}
        </span>
        <span className="footer-legal">
          <a href={href('confidentialitate')}>{t('subsol.confidentialitate')}</a>
          <span>{t('subsol.preturi', { moneda: currency })}</span>
        </span>
      </div>
    </footer>
  )
}
