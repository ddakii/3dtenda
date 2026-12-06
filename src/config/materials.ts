export interface Finish {
  id: string
  name: string
  hex: string
}

/** Powder-coat colours offered in the configurator. */
export const frameFinishes: Finish[] = [
  { id: 'white', name: 'E bardhë', hex: '#f4f5f4' },
  { id: 'light-gray', name: 'Gri e hapur', hex: '#c5c9ce' },
  { id: 'anthracite', name: 'Gri antracit', hex: '#3a4148' },
  { id: 'black', name: 'E zezë', hex: '#1b1e22' },
  { id: 'brown', name: 'Kafe', hex: '#7a5a45' },
]

export const screenFinishes: Finish[] = [
  { id: 'charcoal', name: 'Antracit', hex: '#3e4246' },
  { id: 'stone', name: 'Gur', hex: '#c8bba8' },
  { id: 'sand', name: 'Rërë', hex: '#d9c7a4' },
  { id: 'white', name: 'E bardhë', hex: '#f4f1ea' },
  { id: 'black', name: 'E zezë', hex: '#1e2124' },
]

export function finishName(finishes: Finish[], hex: string): string {
  const match = finishes.find((finish) => finish.hex.toLowerCase() === hex.toLowerCase())
  return match?.name ?? 'E personalizuar'
}
