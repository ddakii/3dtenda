import { defaultConfiguration } from '../config/pergolaCatalog'
import type { Dimensions } from '../types/pergola'

export type CameraPresetName = 'iso' | 'front' | 'side' | 'top' | 'roof' | 'lighting' | 'interior' | 'corner'

export interface CameraPose {
  position: [number, number, number]
  target: [number, number, number]
}

export function measureModel(dimensions: Dimensions) {
  const width = dimensions.width / 1000
  const depth = dimensions.depth / 1000
  const height = dimensions.height / 1000
  const radius = 0.5 * Math.hypot(width, depth, height)
  const targetY = height * 0.42
  return { width, depth, height, radius, targetY }
}

export function poseFor(preset: CameraPresetName, dimensions: Dimensions): CameraPose {
  const measured = measureModel(dimensions)
  const distance = Math.max(3.6, measured.radius * 2.15)
  const target: [number, number, number] = [0, measured.targetY, 0]

  switch (preset) {
    case 'front':
      return { position: [0, measured.height * 0.46, distance * 1.05], target }
    case 'side':
      return { position: [distance * 1.05, measured.height * 0.46, 0], target }
    case 'top':
      return { position: [0, distance * 1.28, distance * 0.1], target }
    case 'roof':
      return {
        position: [measured.width * 0.2, measured.height + 0.85, measured.depth * 0.35],
        target: [0, measured.height * 0.92, 0],
      }
    case 'lighting':
      return {
        position: [measured.width * 0.05, measured.height * 0.62, measured.depth * 0.22],
        target: [0, measured.height * 0.84, 0],
      }
    case 'corner':
      return {
        position: [distance * 0.68, measured.height * 0.46, distance * 0.96],
        target: [0, measured.height * 0.34, measured.depth * 0.04],
      }
    case 'interior':
      return interiorPose(dimensions)
    default:
      return {
        position: [measured.width * 0.55 + 2.4, measured.height + 2.1, measured.depth * 0.7 + 3.4],
        target: [0, measured.height * 0.42, 0],
      }
  }
}

/** Eye height under the roof, looking toward the house and the slat underside. */
export function interiorPose(dimensions: Dimensions): CameraPose {
  const width = dimensions.width / 1000
  const depth = dimensions.depth / 1000
  const height = dimensions.height / 1000
  const eye = 1.66
  const z = Math.max(0.2, depth / 2 - 0.9)
  return {
    position: [width * 0.02, eye, z],
    target: [0, Math.min(height - 0.45, 2.05), z - Math.min(1.8, depth * 0.7)],
  }
}

export function widenForPortrait(
  pose: CameraPose,
  size: { width: number; height: number },
): CameraPose {
  const aspect = size.width / Math.max(1, size.height)
  if (aspect >= 0.95) return pose
  const targetX = pose.target[0]
  const targetY = pose.target[1]
  const targetZ = pose.target[2]
  const scale = 1.32
  return {
    position: [
      targetX + (pose.position[0] - targetX) * scale,
      targetY + (pose.position[1] - targetY) * scale,
      targetZ + (pose.position[2] - targetZ) * scale,
    ],
    target: pose.target,
  }
}

export const INITIAL_POSE = poseFor('iso', defaultConfiguration.dimensions)

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
