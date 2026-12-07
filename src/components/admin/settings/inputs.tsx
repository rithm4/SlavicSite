// Câmpurile formularelor din Setări: numere cu virgulă, procente, texte scurte și lungi.
import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'

interface Base {
  label: ReactNode
  hint?: ReactNode
  className?: string
}

/** Număr: acceptă virgulă sau punct; cât timp se scrie, rămâne exact ce a scris adminul. */
export function NumField({
  label,
  hint,
  className = '',
  value,
  onChange,
  suffix,
  allowEmpty = false,
  placeholder,
}: Base & {
  value: number | null
  onChange: (value: number | null) => void
  suffix?: string
  /** Câmp gol = null (ex. „taxa de livrare se stabilește separat”). */
  allowEmpty?: boolean
  placeholder?: string
}) {
  const [typing, setTyping] = useState<string | null>(null)
  const shown = typing ?? (value === null ? '' : String(value).replace('.', ','))
  const parsed = typing === null ? value : typing.trim() === '' ? null : Number(typing.trim().replace(',', '.'))
  const invalid = typing !== null && ((parsed === null && !allowEmpty) || (parsed !== null && !Number.isFinite(parsed)))
  return (
    <label className={`field ${className}`}>
      <span>{label}</span>
      <span className="num-input">
        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={shown}
          placeholder={placeholder}
          aria-invalid={invalid}
          onChange={(e) => {
            const raw = e.target.value
            setTyping(raw)
            if (raw.trim() === '') {
              if (allowEmpty) onChange(null)
              return
            }
            const n = Number(raw.trim().replace(',', '.'))
            if (Number.isFinite(n)) onChange(n)
          }}
          onBlur={() => setTyping(null)}
        />
        {suffix && <span className="num-suffix">{suffix}</span>}
      </span>
      {invalid ? <small className="field-error">Scrieți un număr.</small> : hint && <small className="muted">{hint}</small>}
    </label>
  )
}

/** Procent: în setări e fracție (0,05), în câmp e 5. */
export function PctField({ value, onChange, ...rest }: Base & { value: number; onChange: (fraction: number) => void }) {
  return (
    <NumField
      {...rest}
      suffix="%"
      value={Math.round(value * 100 * 1e4) / 1e4}
      onChange={(n) => onChange((n ?? 0) / 100)}
    />
  )
}

export function TextField({
  label,
  hint,
  className = '',
  value,
  onChange,
  long = false,
  placeholder,
}: Base & { value: string; onChange: (value: string) => void; long?: boolean; placeholder?: string }) {
  return (
    <label className={`field ${className}`}>
      <span>{label}</span>
      {long ? (
        <textarea rows={3} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type="text" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <small className="muted">{hint}</small>}
    </label>
  )
}

/** Lista de dimensiuni la alegere (mm): se adaugă una câte una, se șterg din chip. */
export function MmOptions({
  label,
  hint,
  value,
  onChange,
}: {
  label: string
  hint?: ReactNode
  value: number[]
  onChange: (next: number[]) => void
}) {
  const [text, setText] = useState('')
  const n = Number(text.trim().replace(',', '.'))
  const valid = text.trim() !== '' && Number.isFinite(n) && n > 0
  const add = () => {
    if (!valid) return
    if (!value.includes(n)) onChange([...value, n].sort((a, b) => b - a))
    setText('')
  }
  return (
    <div className="field set-span">
      <span>{label}</span>
      <div className="set-options">
        {value.length > 0 && (
          <ul className="set-chips">
            {value.map((mm) => (
              <li key={mm}>
                {String(mm).replace('.', ',')} mm
                <button type="button" aria-label={`Șterge ${mm} mm`} onClick={() => onChange(value.filter((x) => x !== mm))}>
                  <X size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <span className="set-options-add">
          <span className="num-input">
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              aria-label={`${label}: adaugă, în mm`}
              placeholder="ex. 80"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  add()
                }
              }}
            />
            <span className="num-suffix">mm</span>
          </span>
          <button type="button" className="btn secondary btn-icon" disabled={!valid} onClick={add}>
            <Plus size={16} aria-hidden="true" /> Adaugă
          </button>
        </span>
      </div>
      {hint && <small className="muted">{hint}</small>}
    </div>
  )
}

/** Titlul unui grup de câmpuri, cu acțiuni în dreapta. */
export function Block({ title, text, actions, children }: { title: string; text?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="set-block">
      <header className="set-block-head">
        <div>
          <h3>{title}</h3>
          {text && <p className="muted">{text}</p>}
        </div>
        {actions}
      </header>
      {children}
    </section>
  )
}
