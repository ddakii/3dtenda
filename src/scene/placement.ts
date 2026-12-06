import type { PergolaLayout } from '../utils/geometry'

export function facadeZ(layout: PergolaLayout): number {
  return layout.installationType === 'wall-mounted' ? -layout.depth / 2 - 0.05 : -layout.depth / 2 - 1.8
}

export function terraceBounds(layout: PergolaLayout) {
  const back = facadeZ(layout) - 0.15
  const front = layout.depth / 2 + 4.4
  const left = -layout.width / 2 - 4.2
  const right = layout.width / 2 + 7.6
  return {
    back,
    front,
    left,
    right,
    width: right - left,
    depth: front - back,
    centerX: (left + right) / 2,
    centerZ: (back + front) / 2,
  }
}
