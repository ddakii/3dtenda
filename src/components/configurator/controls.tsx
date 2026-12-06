import type { ReactNode } from 'react'
import type { Finish } from '../../config/materials'

export function ColorSwatches({
  label,
  finishes,
  value,
  onChange,
}: {
  label: string
  finishes: Finish[]
  value: string
  onChange: (hex: string) => void
}) {
  return (
    <fieldset>
      <legend className="mb-2 flex w-full items-center justify-between text-sm">
        <span>{label}</span>
        <span className="font-mono text-[11px] uppercase tracking-wide text-muted">{value}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {finishes.map((finish) => {
          const selected = finish.hex.toLowerCase() === value.toLowerCase()
          return (
            <button
              key={finish.id}
              type="button"
              title={finish.name}
              aria-label={finish.name}
              aria-pressed={selected}
              onClick={() => onChange(finish.hex)}
              className={`h-8 w-8 rounded-full ring-2 ring-offset-2 ring-offset-panel ${
                selected ? 'ring-ink' : 'ring-transparent hover:ring-line'
              }`}
              style={{ backgroundColor: finish.hex }}
            />
          )
        })}
        <label
          className="relative h-8 w-8 cursor-pointer rounded-full ring-2 ring-offset-2 ring-offset-panel ring-line"
          title="Custom colour"
        >
          <span className="sr-only">Custom {label.toLowerCase()}</span>
          <input
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
          <span
            className="block h-full w-full rounded-full border border-line"
            style={{ backgroundColor: value }}
          />
        </label>
      </div>
    </fieldset>
  )
}

export function PanelSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="border-b border-line px-4 py-4">
      <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{title}</h2>
      {children}
    </section>
  )
}
