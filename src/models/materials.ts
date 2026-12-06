import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { PergolaConfiguration } from '../types/pergola'

function createPowderCoat(color: string, roughness: number) {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.28,
    roughness,
    clearcoat: 0.28,
    clearcoatRoughness: 0.38,
    envMapIntensity: 0.7,
  })
}

export function usePergolaMaterials(config: PergolaConfiguration) {
  const frame = useMemo(
    () => createPowderCoat(config.frameColor, 0.42),
    [config.frameColor],
  )
  const roof = useMemo(() => createPowderCoat(config.roofColor, 0.36), [config.roofColor])
  const fabric = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: config.screenColor,
        roughness: 0.94,
        metalness: 0,
      }),
    [config.screenColor],
  )
  const panel = useMemo(() => {
    const material = createPowderCoat(config.frameColor, 0.5)
    const color = new THREE.Color(config.frameColor)
    color.offsetHSL(0, -0.04, 0.06)
    material.color.copy(color)
    return material
  }, [config.frameColor])
  const glass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#d7e6ec',
        metalness: 0,
        roughness: 0.06,
        transmission: 0.88,
        thickness: 0.02,
        ior: 1.5,
        transparent: true,
        envMapIntensity: 1.25,
      }),
    [],
  )
  const concrete = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#d5d0c7', roughness: 0.94, metalness: 0 }),
    [],
  )
  const plaster = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#e6e1d8', roughness: 0.96, metalness: 0 }),
    [],
  )
  const stone = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#cfc6ba', roughness: 0.9, metalness: 0 }),
    [],
  )

  useEffect(() => () => frame.dispose(), [frame])
  useEffect(() => () => roof.dispose(), [roof])
  useEffect(() => () => fabric.dispose(), [fabric])
  useEffect(() => () => panel.dispose(), [panel])
  useEffect(() => () => glass.dispose(), [glass])
  useEffect(() => () => concrete.dispose(), [concrete])
  useEffect(() => () => plaster.dispose(), [plaster])
  useEffect(() => () => stone.dispose(), [stone])

  return { frame, roof, fabric, panel, glass, concrete, plaster, stone }
}

export type PergolaMaterials = ReturnType<typeof usePergolaMaterials>
