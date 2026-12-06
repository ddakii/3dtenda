import type { PergolaMaterials } from '../materials'
import type { PergolaLayout } from '../../utils/geometry'

interface BracketsProps {
  layout: PergolaLayout
  materials: PergolaMaterials
  decorative: boolean
  motorized: boolean
}

export function Brackets({ layout, materials, decorative, motorized }: BracketsProps) {
  const leftBeam = layout.beams.find((beam) => beam.id === 'left')

  return (
    <group>
      {decorative &&
        layout.posts.map((post) => {
          const xSign = Math.abs(post.x) < 0.05 ? 0 : Math.sign(post.x)
          const zSign = post.role === 'front' ? 1 : -1
          const y = post.top - 0.11
          return (
            <group key={post.id}>
              {xSign !== 0 && (
                <mesh
                  position={[post.x + xSign * (layout.postSize / 2 + 0.004), y, post.z]}
                  material={materials.frame}
                  castShadow
                >
                  <boxGeometry args={[0.008, 0.2, layout.postSize * 0.72]} />
                </mesh>
              )}
              <mesh
                position={[post.x, y, post.z + zSign * (layout.postSize / 2 + 0.004)]}
                material={materials.frame}
                castShadow
              >
                <boxGeometry args={[layout.postSize * 0.72, 0.2, 0.008]} />
              </mesh>
            </group>
          )
        })}

      {layout.installationType === 'wall-mounted' &&
        [-0.34, -0.12, 0.12, 0.34].map((factor) => (
          <mesh
            key={factor}
            position={[
              layout.width * factor,
              layout.beamCenterY,
              -layout.depth / 2 - 0.03,
            ]}
            material={materials.frame}
            castShadow
          >
            <boxGeometry args={[0.14, layout.beamHeight * 0.72, 0.06]} />
          </mesh>
        ))}

      {motorized && leftBeam && (
        <group
          position={[
            leftBeam.position[0] + 0.02,
            layout.postTop - 0.08,
            -layout.depth / 2 + layout.beamWidth + 0.28,
          ]}
        >
          <mesh material={materials.frame} castShadow>
            <boxGeometry args={[0.16, 0.12, 0.32]} />
          </mesh>
          <mesh position={[0.09, 0, 0.08]}>
            <boxGeometry args={[0.012, 0.012, 0.012]} />
            <meshStandardMaterial color="#7dcea0" emissive="#2e8b57" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}
    </group>
  )
}
