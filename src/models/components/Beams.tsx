import { RoundedBox } from '@react-three/drei'
import type { PergolaMaterials } from '../materials'
import type { PergolaLayout } from '../../utils/geometry'

interface BeamsProps {
  layout: PergolaLayout
  materials: PergolaMaterials
}

export function Beams({ layout, materials }: BeamsProps) {
  return (
    <group>
      {layout.beams.map((beam) => (
        <RoundedBox
          key={beam.id}
          args={beam.size}
          radius={0.008}
          smoothness={4}
          position={beam.position}
          material={materials.frame}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  )
}
