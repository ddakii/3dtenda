import { useEffect, useState } from 'react'
import { dimensionLimits } from '../../config/dimensionRules'
import { useConfiguratorStore } from '../../store/configuratorStore'
import type { DimensionKey } from '../../types/pergola'
import { formatMeters } from '../../utils/format'
import { PanelSection } from './controls'

const keys: DimensionKey[] = ['width', 'depth', 'height']

export function DimensionControls() {
  return (
    <PanelSection title="Dimensions">
      <div className="space-y-4">
        {keys.map((key) => (
          <DimensionField key={key} dimension={key} />
        ))}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted">
        Millimetres. Limits are demo values and must be confirmed by the manufacturer. Profile
        sections stay constant when the size changes.
      </p>
    </PanelSection>
  )
}

function DimensionField({ dimension }: { dimension: DimensionKey }) {
  const rule = dimensionLimits[dimension]
  const value = useConfiguratorStore((state) => state.config.dimensions[dimension])
  const setDimension = useConfiguratorStore((state) => state.setDimension)
  const [text, setText] = useState(String(value))

  useEffect(() => {
    setText(String(value))
  }, [value])

  const commit = () => {
    const next = Number(text)
    setDimension(dimension, next)
    setText(String(useConfiguratorStore.getState().config.dimensions[dimension]))
  }

  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-sm">
        <span>{rule.label}</span>
        <span className="text-xs text-muted">{formatMeters(value)}</span>
      </span>
      <span className="flex items-center gap-3">
        <input
          type="range"
          min={rule.min}
          max={rule.max}
          step={rule.step}
          value={value}
          aria-label={rule.label}
          onChange={(event) => setDimension(dimension, event.target.valueAsNumber)}
          className="w-full"
        />
        <span className="flex items-center gap-1">
          <input
            type="number"
            min={rule.min}
            max={rule.max}
            step={rule.step}
            inputMode="numeric"
            value={text}
            aria-label={`${rule.label} in millimetres`}
            onChange={(event) => setText(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur()
            }}
            className="w-[5.5rem] rounded-md border border-line bg-white px-2 py-1.5 text-right text-sm"
          />
          <span className="text-xs text-muted">mm</span>
        </span>
      </span>
    </label>
  )
}
