import type { InstallationType, RoofType, SideElement, SideId } from '../types/pergola'

export const installationLabels: Record<InstallationType, string> = {
  freestanding: 'E lirë',
  'wall-mounted': 'Në mur',
}

export const roofTypeLabels: Record<RoofType, string> = {
  'adjustable-slats': 'Lamela alumini',
  'fixed-slats': 'Lamela të mbyllura',
  'sandwich-panel': 'Panel sandwich',
}

export const sideElementLabels: Record<SideElement, string> = {
  open: 'E hapur',
  glass: 'Xham fiks',
  'sliding-glass': 'Xham rrëshqitës',
  aluminum: 'Panel alumini',
  'zip-screen': 'Vjellë',
}

export const sideLabels: Record<SideId, string> = {
  front: 'Përpara',
  left: 'Majtas',
  right: 'Djathtas',
  rear: 'Prapa',
}
