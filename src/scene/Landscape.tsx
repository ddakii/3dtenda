import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { PergolaLayout } from '../utils/geometry'
import { facadeZ } from './placement'
import { createFoliageTexture } from './textures'

export function Landscape({ layout, detailed }: { layout: PergolaLayout; detailed: boolean }) {
  const foliage = useMemo(() => createFoliageTexture(), [])
  const hedge = useMemo(
    () => new THREE.MeshStandardMaterial({ map: foliage, color: '#d7e6d0', roughness: 1 }),
    [foliage],
  )
  const leaf = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3c7048', roughness: 0.9 }), [])
  const trunk = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6d5644', roughness: 0.9 }), [])
  const hill = useMemo(() => new THREE.MeshStandardMaterial({ color: '#9aabba', roughness: 1 }), [])
  const pot = useMemo(() => new THREE.MeshStandardMaterial({ color: '#efeae2', roughness: 0.7 }), [])
  useEffect(() => () => foliage.dispose(), [foliage])
  useEffect(() => () => hedge.dispose(), [hedge])
  useEffect(() => () => leaf.dispose(), [leaf])
  useEffect(() => () => trunk.dispose(), [trunk])
  useEffect(() => () => hill.dispose(), [hill])
  useEffect(() => () => pot.dispose(), [pot])

  const face = facadeZ(layout)
  foliage.repeat.set(Math.max(6, (layout.width + 2.4) / 0.5), 4)

  return (
    <group>
      <mesh position={[0.2, 0.72, face + 0.7]} material={hedge} castShadow receiveShadow>
        <boxGeometry args={[layout.width + 2.4, 1.44, 0.55]} />
      </mesh>
      <mesh position={[-layout.width / 2 - 1.4, 1.35, face + 1.6]} material={hedge} castShadow receiveShadow>
        <boxGeometry args={[0.7, 2.4, 2.8]} />
      </mesh>
      <Canopy position={[-layout.width / 2 - 2.2, 0, layout.depth / 2 + 0.2]} leaf={leaf} trunk={trunk} />
      {detailed && <Shrub position={[-layout.width / 2 - 1.2, 0, 0.2]} leaf={leaf} pot={pot} />}
      <Shrub position={[layout.width / 2 + 1.05, 0, -0.15]} leaf={leaf} pot={pot} scale={1.15} />
      <mesh position={[-16, 6, -34]} material={hill}>
        <sphereGeometry args={[10, 10, 8]} />
      </mesh>
      <mesh position={[8, 4.5, -40]} material={hill}>
        <sphereGeometry args={[8, 10, 8]} />
      </mesh>
    </group>
  )
}

function Canopy({
  position,
  leaf,
  trunk,
}: {
  position: [number, number, number]
  leaf: THREE.Material
  trunk: THREE.Material
}) {
  return (
    <group position={position}>
      <mesh position={[0, 2.2, 0]} material={trunk} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 4.4, 8]} />
      </mesh>
      {[
        [0, 4.6, 0, 1.5],
        [-1.1, 4.2, 0.4, 1.05],
        [0.8, 4.35, -0.3, 1.1],
        [0.2, 5.3, 0.2, 0.9],
      ].map(([x, y, z, radius]) => (
        <mesh key={`${x}-${y}`} position={[x, y, z]} material={leaf} castShadow>
          <sphereGeometry args={[radius, 10, 8]} />
        </mesh>
      ))}
    </group>
  )
}

function Shrub({
  position,
  leaf,
  pot,
  scale = 1,
}: {
  position: [number, number, number]
  leaf: THREE.Material
  pot: THREE.Material
  scale?: number
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.28, 0]} material={pot} castShadow>
        <cylinderGeometry args={[0.28, 0.22, 0.42, 10]} />
      </mesh>
      <mesh position={[0, 0.85, 0]} material={leaf} castShadow>
        <sphereGeometry args={[0.42, 8, 6]} />
      </mesh>
      <mesh position={[0.22, 1.15, 0.05]} material={leaf} castShadow>
        <sphereGeometry args={[0.28, 8, 6]} />
      </mesh>
    </group>
  )
}
