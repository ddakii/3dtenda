import { Building2, Columns3 } from 'lucide-react'
import { installationLabels } from '../../config/labels'
import { getModel, pergolaCatalog } from '../../config/pergolaCatalog'
import { useConfiguratorStore } from '../../store/configuratorStore'
import type { InstallationType } from '../../types/pergola'
import { PanelSection } from './controls'

const options: { id: InstallationType; icon: typeof Columns3; detail: string }[] = [
  {
    id: 'freestanding',
    icon: Columns3,
    detail: 'Posts on every corner. All four sides can be enclosed.',
  },
  {
    id: 'wall-mounted',
    icon: Building2,
    detail: 'Rear beam fixes to the facade. Front posts carry the open side.',
  },
]

export function InstallationControls() {
  const installationType = useConfiguratorStore((state) => state.config.installationType)
  const modelId = useConfiguratorStore((state) => state.config.modelId)
  const setInstallationType = useConfiguratorStore((state) => state.setInstallationType)
  const supports = getModel(modelId) ?? pergolaCatalog[0]

  return (
    <PanelSection title="Installation">
      <div className="grid gap-2">
        {options.map((option) => {
          const allowed = supports.supports.installation.includes(option.id)
          const selected = installationType === option.id
          const Icon = option.icon
          return (
            <button
              key={option.id}
              type="button"
              disabled={!allowed}
              aria-pressed={selected}
              onClick={() => setInstallationType(option.id)}
              className={`rounded-xl border px-3 py-3 text-left ${
                selected ? 'border-ink bg-canvas' : 'border-line bg-white hover:border-ink/30'
              } disabled:cursor-not-allowed disabled:opacity-40`}
            >
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Icon className="h-4 w-4" />
                {installationLabels[option.id]}
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-muted">{option.detail}</span>
            </button>
          )
        })}
      </div>
    </PanelSection>
  )
}
