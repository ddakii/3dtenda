import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { PergolaLayout } from '../utils/geometry'

export function OutdoorFurniture({ layout }: { layout: PergolaLayout }) {
  const weave = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#3a342f', roughness: 0.84, metalness: 0.04 }),
    [],
  )
  const cushion = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#f4efe8', roughness: 0.86 }),
    [],
  )
  const stone = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#d5d0c8', roughness: 0.55, metalness: 0.04 }),
    [],
  )
  const lamp = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffe7c4',
        emissive: '#ffc98a',
        emissiveIntensity: 1.4,
        roughness: 0.4,
      }),
    [],
  )
  useEffect(() => () => weave.dispose(), [weave])
  useEffect(() => () => cushion.dispose(), [cushion])
  useEffect(() => () => stone.dispose(), [stone])
  useEffect(() => () => lamp.dispose(), [lamp])

  const sofaZ = -layout.depth / 2 + 1.15
  const sofaLength = Math.min(2.8, Math.max(1.8, layout.width - 1.3))

  return (
    <group>
      <Sectional position={[0.15, 0, sofaZ]} length={sofaLength} weave={weave} cushion={cushion} />
      <RoundTable position={[0.85, 0, sofaZ + 0.9]} stone={stone} />
      <Lantern position={[-layout.width / 2 + 0.45, 0, layout.depth / 2 - 0.35]} lamp={lamp} />
      <Lantern position={[layout.width / 2 - 0.55, 0, -0.2]} lamp={lamp} />
      <Lantern position={[-layout.width / 2 - 0.9, 0, 0.4]} lamp={lamp} />
    </group>
  )
}

function Sectional({
  position,
  length,
  weave,
  cushion,
}: {
  position: [number, number, number]
  length: number
  weave: THREE.Material
  cushion: THREE.Material
}) {
  return (
    <group position={position}>
      <Seat position={[0, 0, 0]} size={[length, 0.86]} weave={weave} cushion={cushion} />
      <Seat position={[length / 2 - 0.15, 0, 0.85]} size={[0.86, 1.5]} weave={weave} cushion={cushion} />
    </group>
  )
}

function Seat({
  position,
  size,
  weave,
  cushion,
}: {
  position: [number, number, number]
  size: [number, number]
  weave: THREE.Material
  cushion: THREE.Material
}) {
  const [width, depth] = size
  return (
    <group position={position}>
      <mesh position={[0, 0.28, 0]} material={weave} castShadow receiveShadow>
        <boxGeometry args={[width, 0.28, depth]} />
      </mesh>
      <mesh position={[0, 0.48, 0]} material={cushion} castShadow receiveShadow>
        <boxGeometry args={[width - 0.08, 0.12, depth - 0.08]} />
      </mesh>
      <mesh position={[0, 0.72, -depth / 2 + 0.08]} material={cushion} castShadow>
        <boxGeometry args={[width - 0.1, 0.36, 0.12]} />
      </mesh>
      {Array.from({ length: Math.max(2, Math.round(width / 0.62)) }, (_, index) => {
        const x = -width / 2 + 0.34 + index * 0.58
        if (x > width / 2 - 0.2) return null
        return (
          <mesh key={index} position={[x, 0.58, 0.02]} material={cushion} castShadow>
            <boxGeometry args={[0.46, 0.1, depth - 0.22]} />
          </mesh>
        )
      })}
    </group>
  )
}

function RoundTable({ position, stone }: { position: [number, number, number]; stone: THREE.Material }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} material={stone} castShadow receiveShadow>
        <cylinderGeometry args={[0.52, 0.52, 0.28, 24]} />
      </mesh>
    </group>
  )
}

function Lantern({ position, lamp }: { position: [number, number, number]; lamp: THREE.Material }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 0.22, 8]} />
        <meshStandardMaterial color="#ece6dc" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.34, 0]} material={lamp}>
        <boxGeometry args={[0.12, 0.16, 0.12]} />
      </mesh>
      <pointLight position={[0, 0.4, 0]} intensity={0.6} distance={2.4} decay={2} color="#ffd7a8" />
    </group>
  )
}
