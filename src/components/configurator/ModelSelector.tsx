import { getModel, pergolaCatalog } from '../../config/pergolaCatalog'
import { useConfiguratorStore } from '../../store/configuratorStore'
import { PanelSection } from './controls'

export function ModelSelector() {
  const modelId = useConfiguratorStore((state) => state.config.modelId)
  const setModel = useConfiguratorStore((state) => state.setModel)
  const active = getModel(modelId) ?? pergolaCatalog[0]

  return (
    <PanelSection title="Model">
      <div className="grid gap-2">
        {pergolaCatalog.map((model) => {
          const selected = model.id === modelId
          return (
            <button
              key={model.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setModel(model.id)}
              className={`flex gap-3 rounded-xl border p-2 text-left transition ${
                selected ? 'border-ink bg-canvas' : 'border-line bg-white hover:border-ink/30'
              }`}
            >
              <ModelThumbnail />
              <span>
                <span className="block text-sm font-semibold">{model.name}</span>
                <span className="mt-0.5 block text-xs leading-snug text-muted">{model.tagline}</span>
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted">{active.visualizationNote}</p>
    </PanelSection>
  )
}

function ModelThumbnail() {
  return (
    <svg viewBox="0 0 72 56" className="h-14 w-[4.5rem] shrink-0 rounded-lg bg-[#dfe6ea]" aria-hidden="true">
      <rect x="10" y="34" width="5" height="14" fill="#3c4146" />
      <rect x="57" y="34" width="5" height="14" fill="#3c4146" />
      <rect x="8" y="28" width="56" height="6" fill="#3c4146" />
      <path d="M12 26h48M12 23h48M12 20h48M12 17h48" stroke="#6d7378" strokeWidth="1.6" />
      <rect x="14" y="46" width="44" height="3" fill="#d5d0c7" />
    </svg>
  )
}
