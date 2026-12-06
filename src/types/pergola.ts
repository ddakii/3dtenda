export const SIDE_IDS = ['front', 'left', 'right', 'rear'] as const
export type SideId = (typeof SIDE_IDS)[number]

export const SIDE_ELEMENTS = [
  'open',
  'glass',
  'sliding-glass',
  'aluminum',
  'zip-screen',
] as const
export type SideElement = (typeof SIDE_ELEMENTS)[number]

export const INSTALLATION_TYPES = ['freestanding', 'wall-mounted'] as const
export type InstallationType = (typeof INSTALLATION_TYPES)[number]

export const ROOF_TYPES = ['adjustable-slats', 'fixed-slats', 'sandwich-panel'] as const
export type RoofType = (typeof ROOF_TYPES)[number]

export type DimensionKey = 'width' | 'depth' | 'height'

export interface Dimensions {
  width: number
  depth: number
  height: number
  unit: 'mm'
}

export interface SideSelection {
  front: SideElement
  left: SideElement
  right: SideElement
  rear: SideElement
}

export interface Accessories {
  ledLighting: boolean
  additionalPosts: boolean
  decorativeBrackets: boolean
  motorizedDrive: boolean
  heating: boolean
}

export interface PergolaConfiguration {
  version: 1
  modelId: string
  dimensions: Dimensions
  installationType: InstallationType
  frameColor: string
  roofColor: string
  screenColor: string
  roofType: RoofType
  roofAngle: number
  sideElements: SideSelection
  accessories: Accessories
}

export interface PergolaModelDefinition {
  id: string
  name: string
  tagline: string
  description: string
  visualizationNote: string
  supports: {
    installation: InstallationType[]
    roofTypes: RoofType[]
    sideElements: SideElement[]
    adjustableAngle: boolean
    led: boolean
    additionalPosts: boolean
    motorizedDrive: boolean
    decorativeBrackets: boolean
  }
}

export interface QuoteContact {
  fullName: string
  company: string
  email: string
  phone: string
  location: string
  notes: string
}

export interface QuoteRequestInput {
  contact: QuoteContact
  configuration: PergolaConfiguration
}

export interface QuoteReceipt {
  reference: string
  submittedAt: string
  delivery: 'demo-local'
  contact: QuoteContact
  configuration: PergolaConfiguration
}

export type CameraPreset = 'iso' | 'front' | 'side' | 'top' | 'roof' | 'lighting' | 'interior' | 'corner'
export type CameraProjection = 'perspective' | 'orthographic'
