import type { DimensionKey } from '../types/pergola'

/**
 * Demo manufacturing limits. Replace these with confirmed factory ranges
 * before the configurator is used for real orders.
 */
export const dimensionLimits = {
  width: { min: 2500, max: 8000, step: 100, default: 4000, label: 'Gjatësia' },
  depth: { min: 2000, max: 6000, step: 100, default: 3000, label: 'Gjerësia' },
  height: { min: 2200, max: 3200, step: 100, default: 2500, label: 'Lartësia' },
} as const satisfies Record<
  DimensionKey,
  { min: number; max: number; step: number; default: number; label: string }
>

export const roofAngleLimits = {
  min: 0,
  max: 110,
  step: 1,
  default: 12,
}

/**
 * Constant profile sizes in millimetres. Geometry uses these as real
 * cross-sections and never scales them with the overall dimensions.
 * They are visual approximations, not certified extrusion drawings.
 */
export const profiles = {
  post: 150,
  beamWidth: 160,
  beamHeight: 220,
  slatWidth: 186,
  slatThickness: 30,
  basePlate: 250,
  basePlateThickness: 10,
  /** Centre-to-centre limit before an intermediate post is introduced. */
  maxPostSpacing: 5500,
  /** Tighter spacing used when additional posts are requested. */
  additionalPostSpacing: 3000,
} as const

export function clampDimension(key: DimensionKey, value: number): number {
  const rule = dimensionLimits[key]
  if (!Number.isFinite(value)) return rule.default
  const snapped = Math.round(value / rule.step) * rule.step
  return Math.min(rule.max, Math.max(rule.min, snapped))
}

export function clampRoofAngle(value: number): number {
  if (!Number.isFinite(value)) return roofAngleLimits.default
  const snapped = Math.round(value / roofAngleLimits.step) * roofAngleLimits.step
  return Math.min(roofAngleLimits.max, Math.max(roofAngleLimits.min, snapped))
}
