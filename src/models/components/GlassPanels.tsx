import type { PergolaMaterials } from '../materials'
import type { BayOpening } from '../../utils/geometry'
import type { SideElement } from '../../types/pergola'

interface GlassPanelsProps {
  openings: BayOpening[]
  sideElements: Record<BayOpening['side'], SideElement>
  materials: PergolaMaterials
}

export function GlassPanels({ openings, sideElements, materials }: GlassPanelsProps) {
  return (
    <group>
      {openings.map((opening) => {
        const element = sideElements[opening.side]
        if (element === 'open') return null
        return (
          <BayInfill
            key={`${opening.side}-${opening.index}`}
            opening={opening}
            element={element}
            materials={materials}
          />
        )
      })}
    </group>
  )
}

function BayInfill({
  opening,
  element,
  materials,
}: {
  opening: BayOpening
  element: Exclude<SideElement, 'open'>
  materials: PergolaMaterials
}) {
  const span = opening.axis === 'x' ? opening.size[0] : opening.size[2]
  const height = opening.size[1]
  const rotation: [number, number, number] = opening.axis === 'z' ? [0, -Math.PI / 2, 0] : [0, 0, 0]
  const divisions =
    element === 'zip-screen' ? 1 : Math.max(1, Math.min(6, Math.round(span / (element === 'sliding-glass' ? 0.95 : 1.1))))

  return (
    <group position={opening.position} rotation={rotation}>
      {element === 'zip-screen' ? (
        <ZipScreen span={span} height={height} materials={materials} />
      ) : (
        <group>
          {element === 'sliding-glass' && (
            <>
              <mesh position={[0, height / 2 - 0.02, 0]} material={materials.frame} castShadow>
                <boxGeometry args={[span, 0.04, 0.07]} />
              </mesh>
              <mesh position={[0, -height / 2 + 0.016, 0]} material={materials.frame} receiveShadow>
                <boxGeometry args={[span, 0.028, 0.08]} />
              </mesh>
            </>
          )}
          {Array.from({ length: divisions }, (_, index) => {
            const panelSpan = span / divisions
            const x = -span / 2 + panelSpan / 2 + index * panelSpan
            const track = element === 'sliding-glass' ? (index % 2 === 0 ? 0.016 : -0.016) : 0
            return (
              <FramedPane
                key={index}
                position={[x, 0, track]}
                width={panelSpan - (element === 'sliding-glass' ? 0.012 : 0.008)}
                height={height - (element === 'sliding-glass' ? 0.07 : 0.004)}
                materials={materials}
                infill={element === 'aluminum' ? 'aluminum' : 'glass'}
                handle={element === 'sliding-glass'}
              />
            )
          })}
        </group>
      )}
    </group>
  )
}

function FramedPane({
  position,
  width,
  height,
  materials,
  infill,
  handle,
}: {
  position: [number, number, number]
  width: number
  height: number
  materials: PergolaMaterials
  infill: 'glass' | 'aluminum'
  handle: boolean
}) {
  const profile = 0.042
  const innerW = Math.max(0.05, width - profile * 2)
  const innerH = Math.max(0.05, height - profile * 2)
  const fill = infill === 'glass' ? materials.glass : materials.panel

  return (
    <group position={position}>
      <mesh position={[0, height / 2 - profile / 2, 0]} material={materials.frame} castShadow>
        <boxGeometry args={[width, profile, 0.04]} />
      </mesh>
      <mesh position={[0, -height / 2 + profile / 2, 0]} material={materials.frame} castShadow>
        <boxGeometry args={[width, profile, 0.04]} />
      </mesh>
      <mesh position={[-width / 2 + profile / 2, 0, 0]} material={materials.frame} castShadow>
        <boxGeometry args={[profile, height, 0.04]} />
      </mesh>
      <mesh position={[width / 2 - profile / 2, 0, 0]} material={materials.frame} castShadow>
        <boxGeometry args={[profile, height, 0.04]} />
      </mesh>
      <mesh material={fill} castShadow={infill === 'aluminum'} receiveShadow>
        <boxGeometry args={[innerW, innerH, infill === 'glass' ? 0.012 : 0.016]} />
      </mesh>
      {infill === 'aluminum' && (
        <mesh position={[0, 0, 0.01]} material={materials.frame}>
          <boxGeometry args={[innerW * 0.92, 0.008, 0.006]} />
        </mesh>
      )}
      {handle && (
        <mesh position={[width / 2 - profile - 0.03, 0, 0.028]} material={materials.frame}>
          <boxGeometry args={[0.012, 0.16, 0.018]} />
        </mesh>
      )}
    </group>
  )
}

function ZipScreen({
  span,
  height,
  materials,
}: {
  span: number
  height: number
  materials: PergolaMaterials
}) {
  return (
    <group>
      <mesh position={[0, height / 2 - 0.08, 0.03]} material={materials.frame} castShadow>
        <boxGeometry args={[span, 0.15, 0.11]} />
      </mesh>
      <mesh position={[-span / 2 + 0.022, -0.06, 0.02]} material={materials.frame} castShadow>
        <boxGeometry args={[0.044, height - 0.2, 0.055]} />
      </mesh>
      <mesh position={[span / 2 - 0.022, -0.06, 0.02]} material={materials.frame} castShadow>
        <boxGeometry args={[0.044, height - 0.2, 0.055]} />
      </mesh>
      <mesh position={[0, -0.12, 0]} material={materials.fabric} castShadow receiveShadow>
        <boxGeometry args={[Math.max(0.2, span - 0.1), Math.max(0.4, height - 0.42), 0.012]} />
      </mesh>
      <mesh position={[0, -height / 2 + 0.05, 0.02]} material={materials.frame} castShadow>
        <boxGeometry args={[Math.max(0.2, span - 0.08), 0.045, 0.032]} />
      </mesh>
    </group>
  )
}
