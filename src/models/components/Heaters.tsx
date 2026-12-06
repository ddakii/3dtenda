import type { PergolaMaterials } from '../materials'
import type { PergolaLayout } from '../../utils/geometry'

interface HeatersProps {
  layout: PergolaLayout
  enabled: boolean
  materials: PergolaMaterials
}

export function Heaters({ layout, enabled, materials }: HeatersProps) {
  if (!enabled) return null
  const y = layout.postTop - 0.16
  const z = layout.depth / 2 - layout.beamWidth - 0.05
  const positions = [-layout.width * 0.22, layout.width * 0.22]

  return (
    <group>
      {positions.map((x) => (
        <group key={x} position={[x, y, z]}>
          <mesh material={materials.frame} castShadow>
            <boxGeometry args={[0.72, 0.07, 0.14]} />
          </mesh>
          <mesh position={[0, -0.042, 0]}>
            <boxGeometry args={[0.6, 0.012, 0.08]} />
            <meshStandardMaterial color="#ffc089" emissive="#ff7a18" emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
