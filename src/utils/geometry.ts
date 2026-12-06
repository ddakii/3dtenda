import { profiles } from '../config/dimensionRules'
import type {
  InstallationType,
  PergolaConfiguration,
  SideId,
} from '../types/pergola'
import { effectiveRoofAngle } from './validation'

const toMeters = (millimetres: number) => millimetres / 1000

export interface PostPlacement {
  id: string
  x: number
  z: number
  /** Top of the post, in metres, measured from the patio. */
  top: number
  role: 'front' | 'rear'
}

export interface BeamPlacement {
  id: 'front' | 'rear' | 'left' | 'right'
  position: [number, number, number]
  size: [number, number, number]
}

export interface SlatPlacement {
  index: number
  position: [number, number, number]
  length: number
  width: number
  thickness: number
}

export interface BayOpening {
  side: SideId
  index: number
  position: [number, number, number]
  /** World size. The thin axis is the wall thickness. */
  size: [number, number, number]
  /** Axis the opening runs along. */
  axis: 'x' | 'z'
}

export interface PergolaLayout {
  width: number
  depth: number
  height: number
  postSize: number
  beamWidth: number
  beamHeight: number
  postTop: number
  beamCenterY: number
  installationType: InstallationType
  posts: PostPlacement[]
  beams: BeamPlacement[]
  slats: SlatPlacement[]
  openings: BayOpening[]
  roofAngle: number
  notices: string[]
}

/**
 * Builds an approximate parametric layout in metres.
 * Structural profiles keep a constant cross-section. Only lengths,
 * counts, and positions respond to the selected dimensions.
 */
export function buildLayout(config: PergolaConfiguration): PergolaLayout {
  const width = toMeters(config.dimensions.width)
  const depth = toMeters(config.dimensions.depth)
  const height = toMeters(config.dimensions.height)
  const postSize = toMeters(profiles.post)
  const beamWidth = toMeters(profiles.beamWidth)
  const beamHeight = toMeters(profiles.beamHeight)
  const postTop = Math.max(0.8, height - beamHeight)
  const beamCenterY = postTop + beamHeight / 2
  const halfW = width / 2
  const halfD = depth / 2

  const spacing = toMeters(
    config.accessories.additionalPosts ? profiles.additionalPostSpacing : profiles.maxPostSpacing,
  )
  const xStart = -halfW + postSize / 2
  const xEnd = halfW - postSize / 2
  const span = Math.max(0, xEnd - xStart)
  const intervals = Math.max(1, Math.ceil(span / spacing - 1e-9))
  const postXs = Array.from({ length: intervals + 1 }, (_, index) =>
    intervals === 0 ? 0 : xStart + (span * index) / intervals,
  )

  const frontZ = halfD - postSize / 2
  const rearZ = -halfD + postSize / 2
  const posts: PostPlacement[] = []
  postXs.forEach((x, index) => {
    posts.push({ id: `front-${index}`, x, z: frontZ, top: postTop, role: 'front' })
    if (config.installationType === 'freestanding') {
      posts.push({ id: `rear-${index}`, x, z: rearZ, top: postTop, role: 'rear' })
    }
  })

  const sideBeamLength = Math.max(0.2, depth - beamWidth * 2)
  const beams: BeamPlacement[] = [
    {
      id: 'front',
      position: [0, beamCenterY, halfD - beamWidth / 2],
      size: [width, beamHeight, beamWidth],
    },
    {
      id: 'rear',
      position: [0, beamCenterY, -halfD + beamWidth / 2],
      size: [width, beamHeight, beamWidth],
    },
    {
      id: 'left',
      position: [-halfW + beamWidth / 2, beamCenterY, 0],
      size: [beamWidth, beamHeight, sideBeamLength],
    },
    {
      id: 'right',
      position: [halfW - beamWidth / 2, beamCenterY, 0],
      size: [beamWidth, beamHeight, sideBeamLength],
    },
  ]

  const innerDepth = Math.max(0.4, depth - beamWidth * 2)
  const slatWidth = toMeters(profiles.slatWidth)
  const slatThickness = toMeters(profiles.slatThickness)
  const closedGap = 0.01
  const slatCount = Math.max(2, Math.round(innerDepth / (slatWidth + closedGap)))
  const step = innerDepth / slatCount
  const slatLength = Math.max(0.4, width - beamWidth * 2 - 0.02)
  const slats: SlatPlacement[] = Array.from({ length: slatCount }, (_, index) => ({
    index,
    position: [0, beamCenterY, -innerDepth / 2 + step / 2 + step * index],
    length: slatLength,
    width: slatWidth,
    thickness: slatThickness,
  }))

  const openings = buildOpenings({
    installationType: config.installationType,
    postXs,
    postSize,
    postTop,
    frontZ,
    rearZ,
    halfD,
    beamWidth,
  })

  const notices: string[] = []
  if (config.dimensions.depth > 4500) {
    notices.push(
      'Projection over 4.5 m is shown without intermediate depth posts. Confirm the beam specification.',
    )
  }
  if (config.dimensions.width >= 7000) {
    notices.push('This width uses multiple bays. Have the span checked before ordering.')
  }

  return {
    width,
    depth,
    height,
    postSize,
    beamWidth,
    beamHeight,
    postTop,
    beamCenterY,
    installationType: config.installationType,
    posts,
    beams,
    slats,
    openings,
    roofAngle: effectiveRoofAngle(config),
    notices,
  }
}

function buildOpenings(input: {
  installationType: InstallationType
  postXs: number[]
  postSize: number
  postTop: number
  frontZ: number
  rearZ: number
  halfD: number
  beamWidth: number
}): BayOpening[] {
  const openings: BayOpening[] = []
  const y0 = 0.04
  const y1 = input.postTop - 0.012
  const bayHeight = Math.max(0.4, y1 - y0)
  const centerY = y0 + bayHeight / 2
  const inset = 0.01

  const pushXBays = (side: SideId, z: number) => {
    for (let index = 0; index < input.postXs.length - 1; index += 1) {
      const left = input.postXs[index] + input.postSize / 2 + inset
      const right = input.postXs[index + 1] - input.postSize / 2 - inset
      const bayWidth = right - left
      if (bayWidth < 0.25) continue
      openings.push({
        side,
        index,
        position: [(left + right) / 2, centerY, z],
        size: [bayWidth, bayHeight, 0.04],
        axis: 'x',
      })
    }
  }

  pushXBays('front', input.frontZ)
  if (input.installationType === 'freestanding') {
    pushXBays('rear', input.rearZ)
  }

  const rearInner =
    input.installationType === 'freestanding'
      ? input.rearZ + input.postSize / 2 + inset
      : -input.halfD + input.beamWidth + inset
  const frontInner = input.frontZ - input.postSize / 2 - inset
  const sideLength = frontInner - rearInner
  if (sideLength > 0.25 && input.postXs.length > 0) {
    const zCenter = (rearInner + frontInner) / 2
    openings.push({
      side: 'left',
      index: 0,
      position: [input.postXs[0], centerY, zCenter],
      size: [0.04, bayHeight, sideLength],
      axis: 'z',
    })
    openings.push({
      side: 'right',
      index: 0,
      position: [input.postXs[input.postXs.length - 1], centerY, zCenter],
      size: [0.04, bayHeight, sideLength],
      axis: 'z',
    })
  }

  return openings
}

export function openingArea(opening: BayOpening): number {
  const span = opening.axis === 'x' ? opening.size[0] : opening.size[2]
  return Math.max(0, span * opening.size[1])
}
