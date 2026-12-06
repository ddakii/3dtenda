import { useThree } from '@react-three/fiber'
import type { PergolaLayout } from '../utils/geometry'
import { Landscape } from './Landscape'
import { ModernVilla } from './ModernVilla'
import { OutdoorFurniture } from './OutdoorFurniture'
import { Terrace } from './Terrace'

export function ArchitecturalEnvironment({
  layout,
  showFurniture,
}: {
  layout: PergolaLayout
  showFurniture: boolean
}) {
  const detailed = useThree((state) => state.size.width >= 800)
  return (
    <group>
      <Terrace layout={layout} detailedWater={detailed} />
      <ModernVilla layout={layout} />
      <Landscape layout={layout} detailed={detailed} />
      {showFurniture && <OutdoorFurniture layout={layout} />}
    </group>
  )
}
