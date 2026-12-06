import { frameFinishes } from '../../config/materials'
import { useConfiguratorStore } from '../../store/configuratorStore'
import { ColorSwatches, PanelSection } from './controls'

export function MaterialControls() {
  const frameColor = useConfiguratorStore((state) => state.config.frameColor)
  const setFrameColor = useConfiguratorStore((state) => state.setFrameColor)

  return (
    <PanelSection title="Frame">
      <ColorSwatches
        label="Frame colour"
        finishes={frameFinishes}
        value={frameColor}
        onChange={setFrameColor}
      />
      <p className="mt-3 text-xs leading-relaxed text-muted">
        Powder-coat appearance on posts, beams, brackets, and enclosure frames.
      </p>
    </PanelSection>
  )
}
