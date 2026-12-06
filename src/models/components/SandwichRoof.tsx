import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { PergolaMaterials } from '../materials'
import type { PergolaLayout } from '../../utils/geometry'

interface SandwichRoofProps {
  layout: PergolaLayout
  materials: PergolaMaterials
}

export function SandwichRoof({ layout, materials }: SandwichRoofProps) {
  const skin = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#e7ebef',
        roughness: 0.62,
        metalness: 0.12,
      }),
    [],
  )
  useEffect(() => () => skin.dispose(), [skin])

  const innerW = Math.max(0.4, layout.width - layout.beamWidth * 2 - 0.03)
  const innerD = Math.max(0.4, layout.depth - layout.beamWidth * 2 - 0.03)
  const thickness = 0.05
  const y = layout.beamCenterY + layout.beamHeight / 2 - thickness / 2 - 0.01
  const count = Math.max(1, Math.round(innerD / 0.9))
  const depthEach = innerD / count

  return (
    <group>
      {Array.from({ length: count }, (_, index) => {
        const z = -innerD / 2 + depthEach / 2 + index * depthEach
        return (
          <group key={index} position={[0, y, z]}>
            <mesh material={skin} castShadow receiveShadow>
              <boxGeometry args={[innerW, thickness, Math.max(0.08, depthEach - 0.018)]} />
            </mesh>
            <mesh position={[0, thickness / 2 + 0.004, 0]} material={materials.frame}>
              <boxGeometry args={[innerW + 0.01, 0.008, 0.016]} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
