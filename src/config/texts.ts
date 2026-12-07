// Textele site-ului care se pot schimba din panoul admin (Setări → Texte).
// Aici stau textele implicite, pe pagini; ce schimbă adminul se păstrează pe server și le înlocuiește.
// În pagini: t('acasa.titlu') sau, cu valori din catalog, t('produse.catalogText', { lungime: 500 }):
// în text, {lungime} se înlocuiește cu valoarea dată.

export interface TextDef {
  key: string
  /** Unde apare textul, cum îl vede adminul. */
  label: string
  default: string
  /** Text lung (paragraf): în admin are câmp mare. */
  long?: boolean
}

export interface TextGroup {
  id: string
  title: string
  items: TextDef[]
}

const x = (key: string, label: string, text: string, long = false): TextDef => ({ key, label, default: text, ...(long ? { long } : {}) })

export const textGroups: TextGroup[] = [
  {
    id: 'acasa',
    title: 'Pagina Acasă',
    items: [
      x('acasa.hero.kicker', 'Primul ecran – rândul mic de deasupra titlului', 'Producător din Satu Mare, România'),
      x('acasa.hero.titlu', 'Primul ecran – titlul mare', 'Elemente din lemn pentru lădițe, direct de la producător'),
      x('acasa.hero.text', 'Primul ecran – textul de lângă titlu', 'Scânduri, funduri și seturi complete pentru ambalaje de fructe, legume și mărfuri industriale. Comenzi pentru firme, pe paleți, cu factură proformă generată pe loc.', true),
      x('acasa.hero.buton1', 'Primul ecran – butonul principal', 'Comandă online'),
      x('acasa.hero.buton2', 'Primul ecran – al doilea buton', 'Vezi produsele'),
      x('acasa.set.titlu', 'Banda de sub lădiță – titlu', 'Set complet pentru o lădiță'),
      x('acasa.set.detalii', 'Banda de sub lădiță – detalii (poți folosi {lungime}, {latime}, {elemente})', '{lungime} × {latime} mm · {elemente} elemente'),
      x('acasa.set.detaliiLat', 'Banda de sub lădiță – continuarea detaliilor (doar pe ecran lat)', ', livrate nemontate'),
      x('acasa.card1.titlu', 'Cardul cu produse – titlu (poți folosi {numar})', '{numar} elemente standard'),
      x('acasa.card1.text', 'Cardul cu produse – text', 'Tot ce intră într-o lădiță, plus setul complet'),
      x('acasa.card2.titlu', 'Cardul închis la culoare – titlu', 'Factură proformă'),
      x('acasa.card2.text', 'Cardul închis la culoare – text', 'PDF, imediat după comandă'),
      x('acasa.avantaje.eticheta', 'Secțiunea Avantaje – eticheta mică', 'Avantaje'),
      x('acasa.avantaje.titlu', 'Secțiunea Avantaje – titlu', 'De ce să lucrați cu noi'),
      x('acasa.avantaje.text', 'Secțiunea Avantaje – text', 'Producem în serie elementele de care are nevoie o linie de ambalare: aceleași dimensiuni, aceeași calitate, la fiecare livrare.', true),
      x('acasa.avantaje.link', 'Secțiunea Avantaje – linkul din dreapta', 'Despre companie'),
      x('acasa.avantaj1.titlu', 'Avantaj 1 – titlu', 'Proformă imediat'),
      x('acasa.avantaj1.text', 'Avantaj 1 – text', 'Configurați comanda online și descărcați factura proformă în PDF, fără să așteptați o ofertă pe e-mail.', true),
      x('acasa.avantaj2.titlu', 'Avantaj 2 – titlu', 'Dimensiuni la comandă'),
      x('acasa.avantaj2.text', 'Avantaj 2 – text', 'Pe lângă catalog, debităm elemente după dimensiunile dumneavoastră, din plop, pin, molid sau fag.', true),
      x('acasa.avantaj3.titlu', 'Avantaj 3 – titlu', 'Setul complet, gata de montat'),
      x('acasa.avantaj3.text', 'Avantaj 3 – text (poți folosi {elemente})', 'Toate cele {elemente} elemente ale unei lădițe, livrate împreună pe paleți: le montați direct la voi.', true),
      x('acasa.avantaj4.titlu', 'Avantaj 4 – titlu', 'Livrare pe paleți'),
      x('acasa.avantaj4.text', 'Avantaj 4 – text', 'Comandați în paleți sau în bucăți. Ridicare de la depozit sau livrare la adresa firmei.', true),
      x('acasa.catalog.eticheta', 'Secțiunea Catalog – eticheta mică', 'Catalog'),
      x('acasa.catalog.titlu', 'Secțiunea Catalog – titlu', 'Produse din catalog'),
      x('acasa.catalog.text', 'Secțiunea Catalog – text', 'Prețuri fără TVA. Pentru volume mari se aplică reducere automată.', true),
      x('acasa.catalog.link', 'Secțiunea Catalog – linkul din dreapta', 'Tot catalogul'),
      x('acasa.proces.eticheta', 'Secțiunea Cum comandați – eticheta mică', 'Proces'),
      x('acasa.proces.titlu', 'Secțiunea Cum comandați – titlu', 'Cum comandați'),
      x('acasa.proces.text', 'Secțiunea Cum comandați – text', 'Toată comanda durează câteva minute, fără să așteptați o ofertă.', true),
      x('acasa.proces.link', 'Secțiunea Cum comandați – linkul din dreapta', 'Începeți comanda'),
      x('acasa.pas1.titlu', 'Pasul 1 – titlu', 'Alegeți produsele'),
      x('acasa.pas1.text', 'Pasul 1 – text', 'Din catalog sau cu dimensiuni personalizate.'),
      x('acasa.pas2.titlu', 'Pasul 2 – titlu', 'Alegeți data'),
      x('acasa.pas2.text', 'Pasul 2 – text', 'Calendarul arată zilele libere pentru producție.'),
      x('acasa.pas3.titlu', 'Pasul 3 – titlu', 'Datele firmei'),
      x('acasa.pas3.text', 'Pasul 3 – text', 'Denumirea, CUI-ul și persoana de contact.'),
      x('acasa.pas4.titlu', 'Pasul 4 – titlu', 'Primiți proforma'),
      x('acasa.pas4.text', 'Pasul 4 – text', 'Factura proformă în PDF, gata de plată, cu datele noastre bancare.'),
      x('acasa.cta.titlu', 'Banda de la final – titlu', 'Aveți nevoie de o dimensiune care nu e în catalog?'),
      x('acasa.cta.text', 'Banda de la final – text', 'Introduceți lungimea, lățimea și grosimea. Prețul se calculează imediat.', true),
      x('acasa.cta.buton', 'Banda de la final – buton', 'Configurează comanda'),
    ],
  },
  {
    id: 'produse',
    title: 'Pagina Produse',
    items: [
      x('produse.hero.titlu', 'Titlul paginii', 'Produse'),
      x('produse.hero.text', 'Textul de sub titlu', 'Elementele standard ale lăditei și elemente debitate după dimensiunile dumneavoastră.', true),
      x('produse.fapt1', 'Reper 1 din dreapta titlului – eticheta (valoarea e prețul cel mai mic)', 'Preț de la'),
      x('produse.fapt2', 'Reper 2 – eticheta (valoarea e numărul speciilor de lemn)', 'Specii de lemn'),
      x('produse.fapt3', 'Reper 3 – eticheta', 'Pentru export'),
      x('produse.fapt3.valoare', 'Reper 3 – valoarea', 'ISPM 15'),
      x('produse.catalog.titlu', 'Catalog – titlu', 'Catalog standard'),
      x('produse.catalog.text', 'Catalog – text (poți folosi {lungime}, {latime}, {moneda})', 'Elementele unei lădițe de {lungime} × {latime} mm, la bucată sau ca set complet. Prețuri în {moneda}, fără TVA.', true),
      x('produse.personalizat.eticheta', 'Elemente la comandă – eticheta mică', 'Personalizat'),
      x('produse.personalizat.titlu', 'Elemente la comandă – titlu', 'Elemente la comandă'),
      x('produse.personalizat.text', 'Elemente la comandă – text', 'Debităm scânduri după dimensiunile de care aveți nevoie. În formularul de comandă alegeți specia de lemn, dimensiunile și finisajele, iar prețul apare imediat.', true),
      x('produse.personalizat.lungime', 'Elemente la comandă – tabel: Lungime', 'Lungime'),
      x('produse.personalizat.latime', 'Elemente la comandă – tabel: Lățime', 'Lățime'),
      x('produse.personalizat.grosime', 'Elemente la comandă – tabel: Grosime', 'Grosime'),
      x('produse.personalizat.minim', 'Elemente la comandă – tabel: Comandă minimă', 'Comandă minimă'),
      x('produse.personalizat.buton', 'Elemente la comandă – buton', 'Calculează prețul'),
      x('produse.lemn.titlu', 'Cardul cu speciile de lemn – titlu', 'Specii de lemn'),
      x('produse.finisaje.titlu', 'Cardul cu finisaje – titlu', 'Finisaje'),
      x('produse.reduceri.titlu', 'Cardul cu reduceri – titlu', 'Reduceri de volum'),
      x('produse.reduceri.rand', 'Cardul cu reduceri – un rând (poți folosi {suma}, {moneda})', 'Comenzi de la {suma} {moneda}'),
    ],
  },
  {
    id: 'despre',
    title: 'Pagina Despre noi',
    items: [
      x('despre.hero.titlu', 'Titlul paginii', 'Despre noi'),
      x('despre.hero.text', 'Textul de sub titlu', 'Producem elemente din lemn pentru lădițe și ambalaje, pentru firme din România și pentru export.', true),
      x('despre.fapt1', 'Reper 1 – eticheta', 'Lucrăm cu'),
      x('despre.fapt1.valoare', 'Reper 1 – valoarea', 'firme'),
      x('despre.fapt2', 'Reper 2 – eticheta', 'Producție'),
      x('despre.fapt2.valoare', 'Reper 2 – valoarea', 'în serie'),
      x('despre.fapt3', 'Reper 3 – eticheta', 'Plata'),
      x('despre.fapt3.valoare', 'Reper 3 – valoarea', 'transfer bancar'),
      x('despre.intro.eticheta', 'Cine suntem – eticheta mică', 'Cine suntem'),
      x('despre.intro.titlu', 'Cine suntem – titlu', 'Producție de ambalaje din lemn, în serie'),
      x('despre.intro.p1', 'Cine suntem – primul paragraf (poți folosi {firma})', '{firma} produce elementele din care se montează lădițele de lemn: laterale, capete, scânduri de fund, traverse și montanți de colț, la bucată sau ca seturi complete.', true),
      x('despre.intro.p2', 'Cine suntem – al doilea paragraf', 'Lucrăm doar cu firme. Comenzile se fac pe paleți, prețurile sunt publicate pe site, iar factura proformă se emite pe loc. Producția începe după confirmarea plății.', true),
      x('despre.poza1', 'Poza cu lădița – descrierea (poți folosi {elemente})', 'Setul complet, montat: {elemente} elemente'),
      x('despre.nota.titlu', 'Nota dintre poze – titlu', 'ISPM 15'),
      x('despre.nota.text', 'Nota dintre poze – text', 'Tratament termic și marcaj pentru export, la cerere'),
      x('despre.poza2', 'Poza cu paletul – descrierea', 'Livrare pe paleți'),
      x('despre.proces.eticheta', 'Cum lucrăm – eticheta mică', 'Producție'),
      x('despre.proces.titlu', 'Cum lucrăm – titlu', 'Cum lucrăm'),
      x('despre.proces.text', 'Cum lucrăm – text', 'De la scândura brută la paletul gata de livrare.'),
      x('despre.pas1.titlu', 'Cum lucrăm, pasul 1 – titlu', 'Debitare'),
      x('despre.pas1.text', 'Cum lucrăm, pasul 1 – text (poți folosi {specii})', 'Tăiem elementele la cotă din {specii}: aceleași dimensiuni la fiecare lot.', true),
      x('despre.pas2.titlu', 'Cum lucrăm, pasul 2 – titlu', 'Prelucrare'),
      x('despre.pas2.text', 'Cum lucrăm, pasul 2 – text (poți folosi {finisaje})', 'La cerere: {finisaje}, pentru o suprafață curată la ambalare.', true),
      x('despre.pas3.titlu', 'Cum lucrăm, pasul 3 – titlu', 'Tratament ISPM 15'),
      x('despre.pas3.text', 'Cum lucrăm, pasul 3 – text', 'Tratare termică și marcaj pentru ambalajele care pleacă la export.', true),
      x('despre.pas4.titlu', 'Cum lucrăm, pasul 4 – titlu', 'Ambalare și livrare'),
      x('despre.pas4.text', 'Cum lucrăm, pasul 4 – text', 'Stivuite și legate pe paleți. Ridicare de la sediu sau livrare la adresa firmei.', true),
      x('despre.clienti.eticheta', 'Pentru cine lucrăm – eticheta mică', 'Clienți'),
      x('despre.clienti.titlu', 'Pentru cine lucrăm – titlu', 'Pentru cine lucrăm'),
      x('despre.client1.titlu', 'Client 1 – titlu', 'Producători de fructe și legume'),
      x('despre.client1.text', 'Client 1 – text', 'Lădițe pentru mere, struguri, cireșe și legume, pentru piața internă și export.', true),
      x('despre.client2.titlu', 'Client 2 – titlu', 'Exportatori'),
      x('despre.client2.text', 'Client 2 – text', 'Ambalaje tratate ISPM 15, cu marcaj, conform cerințelor fitosanitare.', true),
      x('despre.client3.titlu', 'Client 3 – titlu', 'Fabrici și depozite'),
      x('despre.client3.text', 'Client 3 – text', 'Elemente pentru ambalaje industriale, livrate constant, pe paleți.', true),
      x('despre.cta.titlu', 'Banda de la final – titlu', 'Gata să comandați?'),
      x('despre.cta.text', 'Banda de la final – text', 'Configurați comanda și primiți factura proformă în câteva minute.', true),
      x('despre.cta.buton', 'Banda de la final – buton', 'Comandă online'),
    ],
  },
  {
    id: 'contacte',
    title: 'Pagina Contacte',
    items: [
      x('contacte.hero.titlu', 'Titlul paginii', 'Contacte'),
      x('contacte.hero.text', 'Textul de sub titlu', 'Pentru comenzi folosiți formularul online. Pentru întrebări și oferte, sunați-ne sau scrieți-ne.', true),
      x('contacte.telefon', 'Cardul Telefon – eticheta', 'Telefon'),
      x('contacte.email', 'Cardul E-mail – eticheta', 'E-mail'),
      x('contacte.email.text', 'Cardul E-mail – textul de sub adresă', 'Oferte, documente și întrebări'),
      x('contacte.adresa', 'Cardul Adresa – eticheta', 'Adresa'),
      x('contacte.adresa.text', 'Cardul Adresa – textul de sub adresă', 'Aici se ridică comenzile'),
      x('contacte.program', 'Cardul Program – eticheta', 'Program'),
      x('contacte.facturare.titlu', 'Date de facturare – titlu', 'Date de facturare'),
      x('contacte.facturare.text', 'Date de facturare – text', 'Pentru plata prin transfer bancar; apar și pe factura proformă.', true),
      x('contacte.formular.titlu', 'Formularul de mesaj – titlu', 'Scrieți-ne'),
      x('contacte.formular.text', 'Formularul de mesaj – text', 'Întrebări, dimensiuni speciale, volume mari: vă răspundem cu o ofertă.', true),
      x('contacte.formular.buton', 'Formularul de mesaj – butonul de trimitere', 'Trimite mesajul'),
      x('contacte.formular.link', 'Formularul de mesaj – linkul de lângă buton', 'Sau calculați direct prețul'),
      x('contacte.formular.trimis', 'Formularul de mesaj – titlul după trimitere', 'Mulțumim, mesajul a ajuns la noi'),
    ],
  },
  {
    id: 'subsol',
    title: 'Subsolul site-ului',
    items: [
      x('subsol.text', 'Textul de sub logo', 'Elemente din lemn pentru lădițe și ambalaje, pentru producători, exportatori și fabrici din România.', true),
      x('subsol.navigare', 'Titlul coloanei cu linkuri', 'Navigare'),
      x('subsol.comanda', 'Linkul spre comandă', 'Comandă online'),
      x('subsol.cont', 'Linkul spre cont', 'Contul firmei'),
      x('subsol.contacte', 'Titlul coloanei cu contacte', 'Contacte'),
      x('subsol.firma', 'Titlul coloanei cu datele firmei', 'Date firmă'),
      x('subsol.confidentialitate', 'Linkul spre politica de confidențialitate', 'Politica de confidențialitate'),
      x('subsol.preturi', 'Nota de jos despre prețuri (poți folosi {moneda})', 'Prețurile de pe site sunt în {moneda}, fără TVA.'),
    ],
  },
  {
    id: 'altele',
    title: 'Alte texte',
    items: [
      x('altele.404.titlu', 'Pagina inexistentă – titlu', 'Pagina nu există'),
      x('altele.404.text', 'Pagina inexistentă – text', 'Linkul e greșit sau pagina a fost mutată. Puteți continua de aici:', true),
      x('altele.404.link1.titlu', 'Pagina inexistentă – linkul 1, titlu', 'Produse și prețuri'),
      x('altele.404.link1.text', 'Pagina inexistentă – linkul 1, text', 'Catalogul standard și elementele la comandă.'),
      x('altele.404.link2.titlu', 'Pagina inexistentă – linkul 2, titlu', 'Comandă online'),
      x('altele.404.link2.text', 'Pagina inexistentă – linkul 2, text', 'Prețul și factura proformă, în câteva minute.'),
      x('altele.404.link3.titlu', 'Pagina inexistentă – linkul 3, titlu', 'Contacte'),
      x('altele.404.link3.text', 'Pagina inexistentă – linkul 3, text', 'Telefon, e-mail, adresă și date de facturare.'),
    ],
  },
]

const defaults = new Map<string, string>()
const index = () => {
  if (defaults.size === 0) for (const g of textGroups) for (const d of g.items) defaults.set(d.key, d.default)
  return defaults
}

let overrides: Record<string, string> = {}

/** Textele schimbate din admin (cheie → text). Cele goale rămân pe textul implicit. */
export function setTextOverrides(next: Record<string, string>) {
  overrides = { ...next }
}

export function textOverrides() {
  return { ...overrides }
}

export function defaultText(key: string) {
  return index().get(key) ?? ''
}

export function t(key: string, vars?: Record<string, string | number>): string {
  const custom = overrides[key]
  let text = custom !== undefined && custom.trim() !== '' ? custom : index().get(key)
  if (text === undefined) {
    if (import.meta.env.DEV) console.warn(`Text lipsă: ${key}`)
    return key
  }
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.split(`{${name}}`).join(String(value))
  return text
}
