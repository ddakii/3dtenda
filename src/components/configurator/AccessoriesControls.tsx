import { getModel, pergolaCatalog } from '../../config/pergolaCatalog'
import { profiles } from '../../config/dimensionRules'
import { useConfiguratorStore } from '../../store/configuratorStore'
import { PanelSection } from './controls'

export function AccessoriesControls() {
  const accessories = useConfiguratorStore((state) => state.config.accessories)
  const modelId = useConfiguratorStore((state) => state.config.modelId)
  const setAccessory = useConfiguratorStore((state) => state.setAccessory)
  const model = getModel(modelId) ?? pergolaCatalog[0]

  return (
    <PanelSection title="Accessories">
      <div className="space-y-2">
        <Toggle
          label="LED lighting"
          detail="Spots in the slats and a warm wash under the roof."
          checked={accessories.ledLighting}
          disabled={!model.supports.led}
          onChange={(value) => setAccessory('ledLighting', value)}
        />
        <Toggle
          label="Additional posts"
          detail={`Tighten post spacing from ${profiles.maxPostSpacing / 1000} m to ${profiles.additionalPostSpacing / 1000} m. Wider pergolas already gain posts automatically.`}
          checked={accessories.additionalPosts}
          disabled={!model.supports.additionalPosts}
          onChange={(value) => setAccessory('additionalPosts', value)}
        />
        <Toggle
          label="Motor housing"
          detail="Visual placeholder for a tubular drive on adjustable slats."
          checked={accessories.motorizedDrive}
          disabled={!model.supports.motorizedDrive}
          onChange={(value) => setAccessory('motorizedDrive', value)}
        />
        <Toggle
          label="Decorative brackets"
          detail="Gusset plates at the head of each post."
          checked={accessories.decorativeBrackets}
          disabled={!model.supports.decorativeBrackets}
          onChange={(value) => setAccessory('decorativeBrackets', value)}
        />
      </div>
    </PanelSection>
  )
}

function Toggle({
  label,
  detail,
  checked,
  disabled,
  onChange,
}: {
  label: string
  detail: string
  checked: boolean
  disabled?: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className={`flex items-start gap-3 rounded-lg border border-line px-3 py-2.5 ${disabled ? 'opacity-45' : 'bg-white'}`}>
      <input
        type="checkbox"
        className="mt-1"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted">{detail}</span>
      </span>
    </label>
  )
}
