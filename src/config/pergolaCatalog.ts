import type { PergolaConfiguration, PergolaModelDefinition } from '../types/pergola'

export const pergolaCatalog: PergolaModelDefinition[] = [
  {
    id: 'pergola-bioclimatic-01',
    name: 'Bioclimatic Slat',
    tagline: 'Motorized aluminum louvers',
    description:
      'Rectangular aluminum posts, a perimeter beam, and a roof of pivoting slats. Freestanding or fixed back to a wall, with optional side enclosures and integrated lighting.',
    visualizationNote:
      'Approximate visualization inspired by a remote-controlled aluminum pergola with adjustable louvers and LED spots. Profile sections and joints are simplified. This is not a fabrication or structural model.',
    supports: {
      installation: ['freestanding', 'wall-mounted'],
      roofTypes: ['adjustable-slats', 'fixed-slats', 'sandwich-panel'],
      sideElements: ['open', 'glass', 'sliding-glass', 'aluminum', 'zip-screen'],
      adjustableAngle: true,
      led: true,
      additionalPosts: true,
      motorizedDrive: true,
      decorativeBrackets: true,
    },
  },
]

export const defaultConfiguration: PergolaConfiguration = {
  version: 1,
  modelId: pergolaCatalog[0].id,
  dimensions: {
    width: 4000,
    depth: 3000,
    height: 2500,
    unit: 'mm',
  },
  installationType: 'freestanding',
  frameColor: '#3a4148',
  roofColor: '#3a4148',
  screenColor: '#3e4246',
  roofType: 'adjustable-slats',
  roofAngle: 14,
  sideElements: {
    front: 'open',
    left: 'open',
    right: 'open',
    rear: 'open',
  },
  accessories: {
    ledLighting: true,
    additionalPosts: false,
    decorativeBrackets: false,
    motorizedDrive: false,
    heating: false,
  },
}

export function getModel(modelId: string): PergolaModelDefinition | undefined {
  return pergolaCatalog.find((model) => model.id === modelId)
}

export function getActiveModel(config: PergolaConfiguration): PergolaModelDefinition {
  return getModel(config.modelId) ?? pergolaCatalog[0]
}
