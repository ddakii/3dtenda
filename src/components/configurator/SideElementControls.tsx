import { screenFinishes } from '../../config/materials'
import { sideElementLabels, sideLabels } from '../../config/labels'
import { getModel, pergolaCatalog } from '../../config/pergolaCatalog'
import { useConfiguratorStore } from '../../store/configuratorStore'
import { SIDE_IDS, type SideElement, type SideId } from '../../types/pergola'
import { ColorSwatches, PanelSection } from './controls'

export function SideElementControls() {
  const sideElements = useConfiguratorStore((state) => state.config.sideElements)
  const installationType = useConfiguratorStore((state) => state.config.installationType)
  const modelId = useConfiguratorStore((state) => state.config.modelId)
  const screenColor = useConfiguratorStore((state) => state.config.screenColor)
  const setSideElement = useConfiguratorStore((state) => state.setSideElement)
  const setScreenColor = useConfiguratorStore((state) => state.setScreenColor)
  const model = getModel(modelId) ?? pergolaCatalog[0]
  const usesScreen = SIDE_IDS.some((side) => sideElements[side] === 'zip-screen')

  return (
    <PanelSection title="Sides">
      <SidePlan
        sideElements={sideElements}
        wallMounted={installationType === 'wall-mounted'}
        onSelect={(side) => {
          const node = document.getElementById(`side-${side}`)
          node?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        }}
      />
      <div className="mt-4 space-y-4">
        {SIDE_IDS.map((side) => {
          const locked = side === 'rear' && installationType === 'wall-mounted'
          return (
            <div key={side} id={`side-${side}`}>
              <p className="mb-1.5 text-sm font-medium">{sideLabels[side]}</p>
              {locked ? (
                <p className="text-xs leading-relaxed text-muted">
                  The rear is the supporting wall, so an enclosure is not available on this side.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {model.supports.sideElements.map((element) => {
                    const selected = sideElements[side] === element
                    return (
                      <button
                        key={element}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSideElement(side, element)}
                        className={`rounded-md border px-2 py-1.5 text-left text-xs ${
                          selected ? 'border-ink bg-ink text-white' : 'border-line bg-white'
                        }`}
                      >
                        {sideElementLabels[element]}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
      {usesScreen && (
        <div className="mt-4">
          <ColorSwatches
            label="Screen fabric"
            finishes={screenFinishes}
            value={screenColor}
            onChange={setScreenColor}
          />
        </div>
      )}
    </PanelSection>
  )
}

function SidePlan({
  sideElements,
  wallMounted,
  onSelect,
}: {
  sideElements: Record<SideId, SideElement>
  wallMounted: boolean
  onSelect: (side: SideId) => void
}) {
  const stroke = (side: SideId) => {
    if (side === 'rear' && wallMounted) return '#c4beb4'
    return sideElements[side] === 'open' ? '#1c1e21' : '#8d5e3c'
  }
  const dash = (side: SideId) => (sideElements[side] === 'open' && !(side === 'rear' && wallMounted) ? '4 3' : '0')

  return (
    <svg viewBox="0 0 180 130" className="w-full rounded-lg bg-canvas" role="img" aria-label="Plan of the pergola sides">
      <rect x="40" y="28" width="100" height="72" fill="#fffcf8" stroke="#e4e0d8" />
      <line x1="40" y1="28" x2="140" y2="28" stroke={stroke('rear')} strokeWidth="4" strokeDasharray={dash('rear')} />
      <line x1="40" y1="100" x2="140" y2="100" stroke={stroke('front')} strokeWidth="4" strokeDasharray={dash('front')} />
      <line x1="40" y1="28" x2="40" y2="100" stroke={stroke('left')} strokeWidth="4" strokeDasharray={dash('left')} />
      <line x1="140" y1="28" x2="140" y2="100" stroke={stroke('right')} strokeWidth="4" strokeDasharray={dash('right')} />
      <PlanLabel x={90} y={16} label={wallMounted ? 'Rear · wall' : 'Rear'} onClick={() => onSelect('rear')} />
      <PlanLabel x={90} y={118} label="Front" onClick={() => onSelect('front')} />
      <PlanLabel x={18} y={66} label="Left" onClick={() => onSelect('left')} />
      <PlanLabel x={158} y={66} label="Right" onClick={() => onSelect('right')} />
    </svg>
  )
}

function PlanLabel({
  x,
  y,
  label,
  onClick,
}: {
  x: number
  y: number
  label: string
  onClick: () => void
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize="9"
      fill="#1c1e21"
      className="cursor-pointer"
      onClick={onClick}
    >
      {label}
    </text>
  )
}
