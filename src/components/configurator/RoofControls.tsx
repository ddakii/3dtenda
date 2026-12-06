import { frameFinishes } from '../../config/materials'
import { roofAngleLimits } from '../../config/dimensionRules'
import { roofTypeLabels } from '../../config/labels'
import { getModel, pergolaCatalog } from '../../config/pergolaCatalog'
import { useConfiguratorStore } from '../../store/configuratorStore'
import type { RoofType } from '../../types/pergola'
import { ColorSwatches, PanelSection } from './controls'

export function RoofControls() {
  const roofType = useConfiguratorStore((state) => state.config.roofType)
  const roofAngle = useConfiguratorStore((state) => state.config.roofAngle)
  const roofColor = useConfiguratorStore((state) => state.config.roofColor)
  const modelId = useConfiguratorStore((state) => state.config.modelId)
  const setRoofType = useConfiguratorStore((state) => state.setRoofType)
  const setRoofAngle = useConfiguratorStore((state) => state.setRoofAngle)
  const setRoofColor = useConfiguratorStore((state) => state.setRoofColor)
  const model = getModel(modelId) ?? pergolaCatalog[0]
  const adjustable = roofType === 'adjustable-slats' && model.supports.adjustableAngle

  return (
    <PanelSection title="Roof">
      <div className="grid grid-cols-2 gap-2">
        {model.supports.roofTypes.map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={roofType === type}
            onClick={() => setRoofType(type as RoofType)}
            className={`rounded-lg border px-2 py-2 text-sm ${
              roofType === type ? 'border-ink bg-ink text-white' : 'border-line bg-white'
            }`}
          >
            {roofTypeLabels[type]}
          </button>
        ))}
      </div>

      <label className={`mt-4 block ${adjustable ? '' : 'opacity-50'}`}>
        <span className="mb-1.5 flex items-baseline justify-between text-sm">
          <span>Slat angle</span>
          <span>{adjustable ? `${roofAngle}°` : '0° closed'}</span>
        </span>
        <input
          type="range"
          min={roofAngleLimits.min}
          max={roofAngleLimits.max}
          step={roofAngleLimits.step}
          value={adjustable ? roofAngle : 0}
          disabled={!adjustable}
          aria-label="Slat angle"
          onChange={(event) => setRoofAngle(event.target.valueAsNumber)}
          className="w-full"
        />
      </label>
      {!adjustable && (
        <p className="mt-2 text-xs text-muted">
          Fixed slats stay closed. Switch to adjustable slats to set an angle.
        </p>
      )}

      <div className="mt-4">
        <ColorSwatches
          label="Roof colour"
          finishes={frameFinishes}
          value={roofColor}
          onChange={setRoofColor}
        />
      </div>
    </PanelSection>
  )
}
