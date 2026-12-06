import { RoundedBox } from '@react-three/drei'
import { profiles } from '../../config/dimensionRules'
import type { PergolaMaterials } from '../materials'
import type { PergolaLayout } from '../../utils/geometry'

interface PostsProps {
  layout: PergolaLayout
  materials: PergolaMaterials
}

export function Posts({ layout, materials }: PostsProps) {
  const plate = profiles.basePlate / 1000
  const plateThickness = profiles.basePlateThickness / 1000
  const shaftHeight = Math.max(0.4, layout.postTop - plateThickness)

  return (
    <group>
      {layout.posts.map((post) => (
        <group key={post.id}>
          <mesh position={[post.x, plateThickness / 2, post.z]} material={materials.frame} receiveShadow>
            <boxGeometry args={[plate, plateThickness, plate]} />
          </mesh>
          <RoundedBox
            args={[layout.postSize, shaftHeight, layout.postSize]}
            radius={0.008}
            smoothness={4}
            position={[post.x, plateThickness + shaftHeight / 2, post.z]}
            material={materials.frame}
            castShadow
            receiveShadow
          />
          <mesh
            position={[post.x, layout.postTop - 0.005, post.z]}
            material={materials.frame}
            castShadow
          >
            <boxGeometry args={[layout.postSize + 0.02, 0.01, layout.postSize + 0.02]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
