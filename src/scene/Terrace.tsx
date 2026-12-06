import { MeshReflectorMaterial } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { PergolaLayout } from '../utils/geometry'
import { facadeZ } from './placement'
import { createDeckTexture, createGrassTexture } from './textures'

export function Terrace({ layout, detailedWater }: { layout: PergolaLayout; detailedWater: boolean }) {
  const deckMap = useMemo(() => createDeckTexture(), [])
  const grassMap = useMemo(() => createGrassTexture(), [])
  useEffect(() => () => deckMap.dispose(), [deckMap])
  useEffect(() => () => grassMap.dispose(), [grassMap])

  const face = facadeZ(layout)
  const deckLeft = -layout.width / 2 - 0.6
  const deckRight = layout.width / 2 + 1.35
  const deckBack = face + 0.15
  const deckFront = layout.depth / 2 + 0.55
  const deckWidth = deckRight - deckLeft
  const deckDepth = deckFront - deckBack
  const deckCenterX = (deckLeft + deckRight) / 2
  const deckCenterZ = (deckBack + deckFront) / 2
  deckMap.repeat.set(deckWidth / 0.42, deckDepth / 2.4)
  grassMap.repeat.set(8, 8)

  const deck = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: deckMap,
        color: '#ffffff',
        roughness: 0.62,
        metalness: 0.02,
      }),
    [deckMap],
  )
  const grass = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: grassMap,
        color: '#ffffff',
        roughness: 1,
      }),
    [grassMap],
  )
  const stone = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#e4ddd2', roughness: 0.84, metalness: 0.02 }),
    [],
  )
  const water = useMemo(
    () =>
      detailedWater
        ? new THREE.MeshPhysicalMaterial({
            color: '#1c7c90',
            roughness: 0.06,
            metalness: 0.04,
            transmission: 0.45,
            thickness: 0.35,
            transparent: true,
            opacity: 0.94,
          })
        : new THREE.MeshStandardMaterial({ color: '#1f7f90', roughness: 0.12, metalness: 0.08 }),
    [detailedWater],
  )
  useEffect(() => () => deck.dispose(), [deck])
  useEffect(() => () => grass.dispose(), [grass])
  useEffect(() => () => stone.dispose(), [stone])
  useEffect(() => () => water.dispose(), [water])

  const poolWidth = 3.6
  const poolDepth = 5.2
  const poolX = deckLeft + 0.35
  const poolZ = deckFront + poolDepth * 0.28

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, -0.42, 2]} receiveShadow material={grass}>
        <planeGeometry args={[42, 36]} />
      </mesh>
      <mesh position={[deckCenterX, -0.11, deckCenterZ]} receiveShadow material={deck}>
        <boxGeometry args={[deckWidth, 0.22, deckDepth]} />
      </mesh>
      <mesh position={[deckLeft - 0.04, -0.08, deckCenterZ]} material={stone}>
        <boxGeometry args={[0.08, 0.28, deckDepth]} />
      </mesh>
      <group position={[poolX, 0, poolZ]}>
        <mesh position={[0, -0.28, 0]} receiveShadow material={stone}>
          <boxGeometry args={[poolWidth + 0.45, 0.28, poolDepth + 0.45]} />
        </mesh>
        {detailedWater ? (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]}>
            <planeGeometry args={[poolWidth, poolDepth]} />
            <MeshReflectorMaterial
              mirror={0.72}
              blur={[192, 192]}
              resolution={512}
              mixBlur={0.8}
              mixStrength={1.4}
              roughness={0.18}
              metalness={0.12}
              color="#17697a"
            />
          </mesh>
        ) : (
          <mesh position={[0, -0.12, 0]} material={water}>
            <boxGeometry args={[poolWidth, 0.08, poolDepth]} />
          </mesh>
        )}
      </group>
    </group>
  )
}
