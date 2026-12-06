import { useState } from 'react'
import { formatUnitQty } from '../lib/format'
import type { QtyUnit } from '../lib/types'

interface QtyInputProps {
  /** Cantitatea în bucăți (așa e stocată mereu). */
  qty: number
  piecesPerPallet: number
  /** Lemnul dintr-o bucată, în m³: din el se trece din m³ în bucăți și înapoi. */
  volumeM3: number
  /** Paleți, m³ sau, pentru produsele vândute pe bucată, bucăți. */
  unit: QtyUnit | 'piece'
  /** Pasul butoanelor −/+ când se lucrează în bucăți (de obicei cantitatea minimă). */
  pieceStep?: number
  /** Eticheta unității la bucăți: „buc" sau „set". */
  pieceLabel: string
  label: string
  invalid?: boolean
  onChange: (pieces: number) => void
}

/** Pasul butoanelor −/+ în m³. */
const M3_STEP = 0.5

export function QtyInput({ qty, piecesPerPallet, volumeM3, unit, pieceStep = 1, pieceLabel, label, invalid, onChange }: QtyInputProps) {
  const inPallets = unit === 'pallet'
  const inPieces = unit === 'piece'
  // cât valorează o unitate din câmp, în bucăți
  const perUnit = inPallets ? piecesPerPallet : inPieces ? 1 : 1 / volumeM3
  const amount = qty / perUnit
  // Cantitățile mici apar ca 0,01, ca să nu pară zero; bucățile exacte sunt afișate dedesubt.
  const shown = qty > 0 ? Math.max(0.01, Math.round(amount * 100) / 100) : 0

  const setShown = (value: number) => onChange(Math.round(Math.max(0, value) * perUnit))

  // ce scrie clientul, cât timp scrie: așa „1,” sau „0,0” rămân în câmp până termină numărul
  const [typing, setTyping] = useState<string | null>(null)
  const onType = (raw: string) => {
    const text = raw.replace(/[^\d.,]/g, '')
    setTyping(text)
    const value = Number(text.replace(',', '.'))
    if (Number.isFinite(value)) setShown(value)
  }

  const step = inPallets ? 1 : inPieces ? pieceStep : M3_STEP
  // −/+ sar la următorul multiplu al pasului (ex. 1,3 m³ → 1,5 m³). Pornesc de la valoarea afișată, nu de la
  // cea exactă: bucățile se rotunjesc, iar 0,5 m³ poate însemna de fapt 0,49994 m³, și „+” ar rămâne pe loc.
  const dec = () => {
    const next = (Math.ceil(shown / step - 1e-9) - 1) * step
    setTyping(null)
    setShown(next < step ? 0 : next)
  }
  const inc = () => {
    setTyping(null)
    setShown((Math.floor(shown / step + 1e-9) + 1) * step)
  }

  return (
    <div className="qty">
      <div className="qty-stepper">
        <button type="button" aria-label={`Scade ${label}`} disabled={qty === 0} onClick={dec}>
          −
        </button>
        {/* text, nu „number”: acceptă și virgula (1,5), oricare ar fi limba browserului */}
        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          aria-label={`${label}, în ${inPallets ? 'paleți' : inPieces ? 'bucăți' : 'metri cubi'}`}
          aria-invalid={invalid}
          value={typing ?? (shown ? String(shown).replace('.', ',') : '')}
          onChange={(e) => onType(e.target.value)}
          onBlur={() => setTyping(null)}
        />
        <button type="button" aria-label={`Crește ${label}`} onClick={inc}>
          +
        </button>
      </div>
      {/* lângă câmp: unitatea, iar după ce se scrie o cantitate, câte bucăți ies */}
      <small className="qty-unit">
        {inPieces ? (
          pieceLabel
        ) : qty > 0 ? (
          <>
            {inPallets ? 'paleți' : 'm³'} · <strong>{formatUnitQty(qty, pieceLabel)}</strong>
          </>
        ) : inPallets ? (
          'paleți'
        ) : (
          'm³'
        )}
      </small>
    </div>
  )
}
