import { z } from 'zod'
import { getModel } from '../config/pergolaCatalog'
import { clampDimension, clampRoofAngle } from '../config/dimensionRules'
import {
  INSTALLATION_TYPES,
  ROOF_TYPES,
  SIDE_ELEMENTS,
  type PergolaConfiguration,
  type SideElement,
} from '../types/pergola'

const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Përdorni një ngjyrë heksadecimale me 6 shifra.')
const sideElementSchema = z.enum(SIDE_ELEMENTS)

export const configurationSchema = z.object({
  version: z.literal(1).default(1),
  modelId: z.string().min(1),
  dimensions: z.object({
    width: z.number().finite(),
    depth: z.number().finite(),
    height: z.number().finite(),
    unit: z.literal('mm'),
  }),
  installationType: z.enum(INSTALLATION_TYPES),
  frameColor: hexColor,
  roofColor: hexColor,
  screenColor: hexColor,
  roofType: z.enum(ROOF_TYPES),
  roofAngle: z.number().finite(),
  sideElements: z.object({
    front: sideElementSchema,
    left: sideElementSchema,
    right: sideElementSchema,
    rear: sideElementSchema,
  }),
  accessories: z.object({
    ledLighting: z.boolean(),
    additionalPosts: z.boolean(),
    decorativeBrackets: z.boolean(),
    motorizedDrive: z.boolean(),
    heating: z.boolean().optional().default(false),
  }),
})

export const quoteFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Shkruani emrin e plotë.').max(80, 'Emri është shumë i gjatë.'),
  company: z.string().trim().max(120, 'Emri i kompanisë është shumë i gjatë.'),
  email: z.email('Shkruani një email të vlefshëm.'),
  phone: z
    .string()
    .trim()
    .min(6, 'Shkruani numrin e telefonit.')
    .max(30, 'Numri është shumë i gjatë.')
    .regex(/^[0-9+().\-\s]+$/, 'Përdorni vetëm shifra dhe simbole telefoni.'),
  location: z
    .string()
    .trim()
    .min(2, 'Shkruani vendin e montimit.')
    .max(160, 'Vendndodhja është shumë e gjatë.'),
  notes: z.string().trim().max(2000, 'Shënimet duhet të jenë nën 2000 karaktere.'),
})

export type QuoteFormValues = z.infer<typeof quoteFormSchema>

function coerceSide(
  value: SideElement,
  allowed: readonly SideElement[],
): SideElement {
  return allowed.includes(value) ? value : 'open'
}

export function normalizeConfiguration(input: PergolaConfiguration): PergolaConfiguration {
  const model = getModel(input.modelId)
  const active = model ?? getModel('pergola-bioclimatic-01')
  const supports = active?.supports
  const installationAllowed = supports?.installation ?? ['freestanding']
  const installationType = installationAllowed.includes(input.installationType)
    ? input.installationType
    : installationAllowed[0]

  const roofAllowed = supports?.roofTypes ?? ['adjustable-slats']
  const roofType = roofAllowed.includes(input.roofType) ? input.roofType : roofAllowed[0]
  const sideAllowed = supports?.sideElements ?? ['open']

  const sideElements = {
    front: coerceSide(input.sideElements.front, sideAllowed),
    left: coerceSide(input.sideElements.left, sideAllowed),
    right: coerceSide(input.sideElements.right, sideAllowed),
    rear:
      installationType === 'wall-mounted'
        ? 'open'
        : coerceSide(input.sideElements.rear, sideAllowed),
  } as const

  return {
    version: 1,
    modelId: active?.id ?? input.modelId,
    dimensions: {
      width: clampDimension('width', input.dimensions.width),
      depth: clampDimension('depth', input.dimensions.depth),
      height: clampDimension('height', input.dimensions.height),
      unit: 'mm',
    },
    installationType,
    frameColor: input.frameColor,
    roofColor: input.roofColor,
    screenColor: input.screenColor,
    roofType,
    roofAngle: clampRoofAngle(input.roofAngle),
    sideElements,
    accessories: {
      ledLighting: supports?.led ? input.accessories.ledLighting : false,
      additionalPosts: supports?.additionalPosts ? input.accessories.additionalPosts : false,
      decorativeBrackets: supports?.decorativeBrackets
        ? input.accessories.decorativeBrackets
        : false,
      motorizedDrive:
        supports?.motorizedDrive && roofType !== 'sandwich-panel'
          ? input.accessories.motorizedDrive
          : false,
      heating: input.accessories.heating ?? false,
    },
  }
}

export function parseConfiguration(input: unknown): PergolaConfiguration | null {
  const result = configurationSchema.safeParse(input)
  if (!result.success) return null
  return normalizeConfiguration(result.data as PergolaConfiguration)
}

export function effectiveRoofAngle(config: PergolaConfiguration): number {
  if (config.roofType === 'fixed-slats' || config.roofType === 'sandwich-panel') return 0
  return config.roofAngle
}
