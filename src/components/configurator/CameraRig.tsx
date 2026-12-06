import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { useConfiguratorStore } from '../../store/configuratorStore'
import {
  measureModel,
  poseFor,
  prefersReducedMotion,
  widenForPortrait,
  type CameraPresetName,
} from '../../utils/camera'
import type { Dimensions } from '../../types/pergola'

interface OrbitLike {
  target: THREE.Vector3
  update: () => void
}

interface Animation {
  fromPos: THREE.Vector3
  toPos: THREE.Vector3
  fromTarget: THREE.Vector3
  toTarget: THREE.Vector3
  elapsed: number
  duration: number
}

const remembered = {
  position: new THREE.Vector3(),
  target: new THREE.Vector3(),
  ready: false,
}

function controlsOf(value: unknown): OrbitLike | null {
  if (!value || typeof value !== 'object' || !('target' in value)) return null
  return value as OrbitLike
}

export function CameraRig() {
  const get = useThree((state) => state.get)
  const camera = useThree((state) => state.camera)
  const width = useConfiguratorStore((state) => state.config.dimensions.width)
  const depth = useConfiguratorStore((state) => state.config.dimensions.depth)
  const height = useConfiguratorStore((state) => state.config.dimensions.height)
  const preset = useConfiguratorStore((state) => state.preset)
  const presetNonce = useConfiguratorStore((state) => state.presetNonce)
  const zoomNonce = useConfiguratorStore((state) => state.zoomNonce)
  const zoomDirection = useConfiguratorStore((state) => state.zoomDirection)
  const dimensionsRef = useRef<Dimensions>({ width, depth, height, unit: 'mm' })
  const previousDimensions = useRef<Dimensions>({ width, depth, height, unit: 'mm' })
  const seenNonce = useRef(0)
  const seenZoom = useRef(0)
  const snapped = useRef(false)
  const animation = useRef<Animation | null>(null)
  dimensionsRef.current = { width, depth, height, unit: 'mm' }

  const animateTo = (position: [number, number, number], target: [number, number, number]) => {
    const controls = controlsOf(get().controls)
    const current = get().camera
    if (!controls) return
    animation.current = {
      fromPos: current.position.clone(),
      toPos: new THREE.Vector3(...position),
      fromTarget: controls.target.clone(),
      toTarget: new THREE.Vector3(...target),
      elapsed: 0,
      duration: prefersReducedMotion() ? 0.01 : 0.7,
    }
  }

  useLayoutEffect(() => {
    const controls = controlsOf(get().controls)
    const current = get().camera
    if (!snapped.current) {
      if (!controls) return
      snapped.current = true
      const pose = widenForPortrait(poseFor('iso', dimensionsRef.current), get().size)
      current.position.set(...pose.position)
      controls.target.set(...pose.target)
      controls.update()
      fitOrthographic(current, get().size, dimensionsRef.current)
      remembered.position.copy(current.position)
      remembered.target.copy(controls.target)
      remembered.ready = true
      return
    }

    if (!remembered.ready) return
    current.position.copy(remembered.position)
    controls?.target.copy(remembered.target)
    controls?.update()
    fitOrthographic(current, get().size, dimensionsRef.current)
  }, [camera, get])

  useEffect(() => {
    if (presetNonce === 0 || presetNonce === seenNonce.current) return
    seenNonce.current = presetNonce
    const rawPose = poseFor(preset as CameraPresetName, dimensionsRef.current)
    const pose = preset === 'interior' ? rawPose : widenForPortrait(rawPose, get().size)
    const current = get().camera
    if (current instanceof THREE.OrthographicCamera) {
      const { radius } = measureModel(dimensionsRef.current)
      const size = get().size
      current.zoom = Math.min(size.width, size.height) / Math.max(1, radius * 2.8)
      current.updateProjectionMatrix()
    }
    animateTo(pose.position, pose.target)
    const currentCamera = get().camera
    if (currentCamera instanceof THREE.PerspectiveCamera) {
      currentCamera.fov = preset === 'interior' ? 60 : 36
      currentCamera.updateProjectionMatrix()
    }
  }, [preset, presetNonce, get])

  useEffect(() => {
    if (zoomNonce === 0 || zoomNonce === seenZoom.current) return
    seenZoom.current = zoomNonce
    const controls = controlsOf(get().controls)
    const current = get().camera
    if (!controls) return
    const offset = current.position.clone().sub(controls.target)
    const near = preset === 'interior' ? 0.35 : 1.8
    const far = preset === 'interior' ? 2.6 : 26
    const nextDistance = THREE.MathUtils.clamp(offset.length() * (zoomDirection > 0 ? 0.82 : 1.22), near, far)
    offset.setLength(nextDistance)
    const next = controls.target.clone().add(offset)
    animateTo(
      [next.x, next.y, next.z],
      [controls.target.x, controls.target.y, controls.target.z],
    )
  }, [zoomNonce, zoomDirection, preset, get])

  useEffect(() => {
    const previous = previousDimensions.current
    if (previous.width === width && previous.depth === depth && previous.height === height) return
    const controls = controlsOf(get().controls)
    const current = get().camera
    if (!controls || !snapped.current) {
      previousDimensions.current = { width, depth, height, unit: 'mm' }
      return
    }
    const nextDimensions = { width, depth, height, unit: 'mm' as const }
    if (preset === 'interior') {
      const pose = poseFor('interior', nextDimensions)
      previousDimensions.current = nextDimensions
      animateTo(pose.position, pose.target)
      return
    }
    const before = measureModel(previous)
    const after = measureModel(nextDimensions)
    const ratio = after.radius / Math.max(0.2, before.radius)
    const offset = current.position.clone().sub(controls.target).multiplyScalar(ratio)
    const nextTarget = new THREE.Vector3(0, after.targetY, 0)
    const nextPosition = nextTarget.clone().add(offset)
    if (current instanceof THREE.OrthographicCamera) {
      current.zoom /= ratio
      current.updateProjectionMatrix()
    }
    previousDimensions.current = { width, depth, height, unit: 'mm' }
    animation.current = {
      fromPos: current.position.clone(),
      toPos: nextPosition,
      fromTarget: controls.target.clone(),
      toTarget: nextTarget,
      elapsed: 0,
      duration: prefersReducedMotion() ? 0.01 : 0.55,
    }
  }, [width, depth, height, preset, get])

  useFrame((_, delta) => {
    const controls = controlsOf(get().controls)
    const current = get().camera
    if (!controls) return
    if (!snapped.current) {
      snapped.current = true
      const pose = widenForPortrait(poseFor('iso', dimensionsRef.current), get().size)
      current.position.set(...pose.position)
      controls.target.set(...pose.target)
      controls.update()
      fitOrthographic(current, get().size, dimensionsRef.current)
    }
    const anim = animation.current
    if (anim) {
      anim.elapsed += delta
      const progress = Math.min(1, anim.elapsed / anim.duration)
      const eased = 1 - (1 - progress) ** 3
      current.position.lerpVectors(anim.fromPos, anim.toPos, eased)
      controls.target.lerpVectors(anim.fromTarget, anim.toTarget, eased)
      controls.update()
      if (progress >= 1) animation.current = null
    }
    if (preset === 'interior' && !animation.current) {
      const halfW = Math.max(0.3, dimensionsRef.current.width / 1000 / 2 - 0.38)
      const halfD = Math.max(0.3, dimensionsRef.current.depth / 1000 / 2 - 0.38)
      const x = THREE.MathUtils.clamp(current.position.x, -halfW, halfW)
      const y = THREE.MathUtils.clamp(current.position.y, 1.5, 1.78)
      const z = THREE.MathUtils.clamp(current.position.z, -halfD, halfD)
      const dx = x - current.position.x
      const dy = y - current.position.y
      const dz = z - current.position.z
      if (dx !== 0 || dy !== 0 || dz !== 0) {
        current.position.set(x, y, z)
        controls.target.x += dx
        controls.target.y += dy
        controls.target.z += dz
        controls.update()
      }
    }
    remembered.position.copy(current.position)
    remembered.target.copy(controls.target)
  })

  return null
}

function fitOrthographic(
  camera: THREE.Camera,
  size: { width: number; height: number },
  dimensions: Dimensions,
) {
  if (!(camera instanceof THREE.OrthographicCamera)) return
  const { radius } = measureModel(dimensions)
  camera.zoom = Math.min(size.width, size.height) / Math.max(1, radius * 2.8)
  camera.updateProjectionMatrix()
}
