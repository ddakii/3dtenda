import { useMemo } from 'react'
import { usePergolaMaterials } from './materials'
import { Beams } from './components/Beams'
import { Brackets } from './components/Brackets'
import { GlassPanels } from './components/GlassPanels'
import { Posts } from './components/Posts'
import { RoofLighting } from './components/Lighting'
import { RoofSlats } from './components/RoofSlats'
import { SandwichRoof } from './components/SandwichRoof'
import { Heaters } from './components/Heaters'
import type { PergolaConfiguration } from '../types/pergola'
import { buildLayout } from '../utils/geometry'

interface PergolaModelProps {
  config: PergolaConfiguration
}

export function PergolaModel({ config }: PergolaModelProps) {
  const layout = useMemo(() => buildLayout(config), [config])
  const materials = usePergolaMaterials(config)
  return (
    <group>
      <Posts layout={layout} materials={materials} />
      <Beams layout={layout} materials={materials} />
      {config.roofType === 'sandwich-panel' ? (
        <SandwichRoof layout={layout} materials={materials} />
      ) : (
        <RoofSlats layout={layout} materials={materials} ledLighting={false} />
      )}
      <RoofLighting layout={layout} enabled={config.accessories.ledLighting} />
      <Heaters layout={layout} enabled={config.accessories.heating} materials={materials} />
      <GlassPanels openings={layout.openings} sideElements={config.sideElements} materials={materials} />
      <Brackets
        layout={layout}
        materials={materials}
        decorative={config.accessories.decorativeBrackets}
        motorized={config.accessories.motorizedDrive && config.roofType === 'adjustable-slats'}
      />
    </group>
  )
}
