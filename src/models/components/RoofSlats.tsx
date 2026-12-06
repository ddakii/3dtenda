import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { SlatLights } from './Lighting'
import type { PergolaMaterials } from '../materials'
import type { PergolaLayout } from '../../utils/geometry'

interface RoofSlatsProps {
  layout: PergolaLayout
  materials: PergolaMaterials
  ledLighting: boolean
}

export function RoofSlats({ layout, materials, ledLighting }: RoofSlatsProps) {
  const refs = useRef<(THREE.Group | null)[]>([])
  const angleRef = useRef(THREE.MathUtils.degToRad(layout.roofAngle))
  const targetRef = useRef(THREE.MathUtils.degToRad(layout.roofAngle))
  targetRef.current = THREE.MathUtils.degToRad(layout.roofAngle)

  useLayoutEffect(() => {
    refs.current.forEach((group) => {
      if (group) group.rotation.x = angleRef.current
    })
  })

  useLayoutEffect(() => {
    let frame = 0
    const step = () => {
      angleRef.current = THREE.MathUtils.damp(angleRef.current, targetRef.current, 5, 1 / 60)
      refs.current.forEach((group) => {
        if (group) group.rotation.x = angleRef.current
      })
      if (Math.abs(angleRef.current - targetRef.current) > 0.002) {
        frame = window.requestAnimationFrame(step)
      }
    }
    frame = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(frame)
  }, [layout.roofAngle])

  return (
    <group>
      {layout.slats.map((slat) => (
        <group
          key={slat.index}
          ref={(node) => {
            refs.current[slat.index] = node
          }}
          position={slat.position}
        >
          <mesh material={materials.roof} castShadow receiveShadow>
            <boxGeometry args={[slat.length - 0.012, slat.thickness * 0.42, slat.width * 0.9]} />
          </mesh>
          <mesh position={[0, -slat.thickness * 0.22, slat.width * 0.16]} material={materials.roof} castShadow receiveShadow>
            <boxGeometry args={[slat.length - 0.012, slat.thickness * 0.2, slat.width * 0.22]} />
          </mesh>
          <mesh position={[0, slat.thickness * 0.16, -slat.width * 0.36]} material={materials.roof} castShadow receiveShadow>
            <boxGeometry args={[slat.length - 0.012, slat.thickness * 0.14, slat.width * 0.14]} />
          </mesh>
          {([-1, 1] as const).map((side) => (
            <mesh key={side} position={[side * (slat.length / 2 - 0.004), 0, 0]} material={materials.frame} castShadow>
              <boxGeometry args={[0.008, slat.thickness * 0.7, slat.width * 0.72]} />
            </mesh>
          ))}
          <SlatLights
            length={slat.length}
            thickness={slat.thickness}
            width={slat.width}
            enabled={ledLighting}
          />
        </group>
      ))}
    </group>
  )
}
