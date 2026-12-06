import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { PergolaLayout } from '../../utils/geometry'

interface SlatLightsProps {
  length: number
  thickness: number
  width: number
  enabled: boolean
}

export function SlatLights({ length, thickness, width, enabled }: SlatLightsProps) {
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2c2e31',
        roughness: 0.3,
        metalness: 0.4,
      }),
    [],
  )

  useEffect(() => {
    if (enabled) {
      material.color.set('#fff6e6')
      material.emissive.set('#ffd9a6')
      material.emissiveIntensity = 4
      material.toneMapped = false
    } else {
      material.color.set('#2c2e31')
      material.emissive.set('#000000')
      material.emissiveIntensity = 0
      material.toneMapped = true
    }
  }, [enabled, material])

  useEffect(() => () => material.dispose(), [material])

  const spacing = 1.05
  const count = Math.max(2, Math.round(length / spacing))
  const positions = Array.from({ length: count }, (_, index) => {
    const span = length - 0.45
    return -span / 2 + (span * index) / Math.max(1, count - 1)
  })

  return (
    <group>
      {positions.map((x) => (
        <mesh key={x} position={[x, -(thickness / 2 + 0.01), width * 0.32]} material={material}>
          <cylinderGeometry args={[0.038, 0.038, 0.016, 18]} />
        </mesh>
      ))}
    </group>
  )
}

interface RoofLightingProps {
  layout: PergolaLayout
  enabled: boolean
}

export function RoofLighting({ layout, enabled }: RoofLightingProps) {
  const strip = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#fff4df',
        emissive: '#ffd7a2',
        emissiveIntensity: 1.35,
        toneMapped: true,
      }),
    [],
  )
  useEffect(() => () => strip.dispose(), [strip])

  if (!enabled) return null

  const y = layout.beamCenterY - layout.beamHeight / 2 + 0.018
  const innerW = Math.max(0.4, layout.width - layout.beamWidth * 2)
  const innerD = Math.max(0.4, layout.depth - layout.beamWidth * 2)
  const frontZ = layout.depth / 2 - layout.beamWidth - 0.02
  const rearZ = -layout.depth / 2 + layout.beamWidth + 0.02
  const sideX = layout.width / 2 - layout.beamWidth - 0.02

  return (
    <group>
      <mesh position={[0, y, frontZ]} material={strip}>
        <boxGeometry args={[innerW, 0.012, 0.028]} />
      </mesh>
      <mesh position={[0, y, rearZ]} material={strip}>
        <boxGeometry args={[innerW, 0.012, 0.028]} />
      </mesh>
      <mesh position={[-sideX, y, 0]} material={strip}>
        <boxGeometry args={[0.028, 0.012, innerD]} />
      </mesh>
      <mesh position={[sideX, y, 0]} material={strip}>
        <boxGeometry args={[0.028, 0.012, innerD]} />
      </mesh>
      <pointLight position={[0, y - 0.42, 0]} intensity={2.4} distance={7} decay={2} color="#ffe3c0" />
      <pointLight position={[-layout.width * 0.18, y - 0.34, 0]} intensity={1.1} distance={4.5} decay={2} color="#fff1dc" />
      <pointLight position={[layout.width * 0.18, y - 0.34, 0]} intensity={1.1} distance={4.5} decay={2} color="#fff1dc" />
    </group>
  )
}
