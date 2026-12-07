// Datele firmei — apar pe factura proformă (PDF), în subsol și pe pagina de contacte.
// Datele fiscale și conturile sunt cele de pe facturile firmei; programul de lucru e încă provizoriu.
export const company = {
  name: 'EUROVYPCUC S.R.L.',
  /** codul fiscal; cu „RO” în față dacă firma e plătitoare de TVA */
  cui: 'RO32447393',
  /** numărul de înregistrare la Registrul Comerțului */
  regCom: 'J24/954/2013',
  /** Sediul social: pe factură și în politica de confidențialitate. */
  legalAddress: ['Loc. Tisa, str. Principală nr. 96, com. Bocicoiu Mare', 'jud. Maramureș, România'],
  /** Punctul de lucru (de aici se ridică marfa): pe site și pe hartă. */
  address: 'Str. Șoimoșeni nr. 32, Satu Mare, România',
  /** Punctul de lucru, cum e scris în declarația de conformitate. */
  workplace: 'str. Șoimoșeni, nr. 32, localitatea Satu Mare, județul Satu Mare',
  phone: '+40 734 291 813',
  email: 'eurovypcuc@yahoo.com',
  /** Contul pentru plăți: pe factura proformă, pe pagina de contacte și în subsol. */
  bank: {
    name: 'Banca Comercială Română',
    /** cod SWIFT/BIC */
    code: 'RNCBROBU',
    iban: 'RO59RNCB0857168451560010',
  },
  /** Regimul de TVA, scris pe factură. */
  vatNote: 'TVA la încasare',
  /** Ce arată harta de pe pagina de contacte. */
  mapQuery: 'Strada Șoimoșeni 32, Satu Mare, România',
  mapZoom: 16,
  /** Programul de lucru (provizoriu, de înlocuit cu cel real). */
  hours: [
    { days: 'Luni – Vineri', time: '08:00 – 17:00' },
    { days: 'Sâmbătă', time: '09:00 – 13:00' },
    { days: 'Duminică', time: 'Închis' },
  ],
}

export const currency = 'EUR'
/** Factura proformă; se pot schimba din admin (Setări → Comenzi și factură). */
export const billing = {
  /** Cota de TVA (21% în România din 1 august 2025). */
  vatRate: 0.21,
  /** Câte zile e valabilă factura proformă de la emitere. */
  validityDays: 5,
  /** Prefixul numărului facturii proforme, ex. EV-2026-0001. */
  prefix: 'EV',
}
