import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { PergolaLayout } from '../utils/geometry'
import { facadeZ } from './placement'

export function ModernVilla({ layout }: { layout: PergolaLayout }) {
  const plaster = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#f4f1ec', roughness: 0.92 }),
    [],
  )
  const frame = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2c333a', roughness: 0.42, metalness: 0.45 }),
    [],
  )
  const glass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#d5e6ee',
        roughness: 0.04,
        metalness: 0,
        transmission: 0.55,
        thickness: 0.04,
        transparent: true,
        opacity: 0.72,
      }),
    [],
  )
  const interior = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffe1bf',
        emissive: '#ffc98a',
        emissiveIntensity: 1.6,
        roughness: 1,
      }),
    [],
  )
  useEffect(() => () => plaster.dispose(), [plaster])
  useEffect(() => () => frame.dispose(), [frame])
  useEffect(() => () => glass.dispose(), [glass])
  useEffect(() => () => interior.dispose(), [interior])

  const face = facadeZ(layout)
  const rearWidth = Math.max(11, layout.width + 5)
  const leftX = -layout.width / 2 - 4.1

  return (
    <group>
      <mesh position={[0.4, 1.7, face - 2.3]} material={plaster} castShadow receiveShadow>
        <boxGeometry args={[rearWidth, 3.4, 4.2]} />
      </mesh>
      <mesh position={[leftX, 2.15, face - 0.2]} material={plaster} castShadow receiveShadow>
        <boxGeometry args={[5.2, 4.3, 6.4]} />
      </mesh>
      <mesh position={[leftX, 4.45, face - 0.2]} material={plaster} castShadow>
        <boxGeometry args={[5.5, 0.16, 6.8]} />
      </mesh>
      <GlassBay
        position={[leftX + 0.15, 1.35, face + 3.02]}
        size={[3.6, 2.35]}
        frame={frame}
        glass={glass}
        interior={interior}
      />
      <GlassBay
        position={[leftX + 0.4, 3.15, face + 3.02]}
        size={[2.4, 1.15]}
        frame={frame}
        glass={glass}
        interior={interior}
      />
      <GlassBay
        position={[0, 1.55, face + 0.04]}
        size={[Math.min(3.6, layout.width * 0.7), 2.45]}
        frame={frame}
        glass={glass}
        interior={interior}
      />
      <pointLight position={[leftX, 1.6, face + 1.2]} intensity={4} distance={9} decay={2} color="#ffc48a" />
      <pointLight position={[0, 1.7, face + 0.8]} intensity={2.2} distance={7} decay={2} color="#ffd7a8" />
    </group>
  )
}

function GlassBay({
  position,
  size,
  frame,
  glass,
  interior,
}: {
  position: [number, number, number]
  size: [number, number]
  frame: THREE.Material
  glass: THREE.Material
  interior: THREE.Material
}) {
  const [width, height] = size
  return (
    <group position={position}>
      <mesh position={[0, 0, -0.18]} material={interior}>
        <planeGeometry args={[width * 0.92, height * 0.92]} />
      </mesh>
      <mesh material={frame}>
        <boxGeometry args={[width + 0.1, height + 0.1, 0.08]} />
      </mesh>
      <mesh position={[0, 0, 0.03]} material={glass}>
        <boxGeometry args={[width, height, 0.02]} />
      </mesh>
      <mesh position={[0, 0, 0.05]} material={frame}>
        <boxGeometry args={[0.045, height, 0.02]} />
      </mesh>
    </group>
  )
}
