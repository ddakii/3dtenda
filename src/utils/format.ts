export function formatMillimeters(value: number): string {
  return `${Math.round(value).toLocaleString('en-US')} mm`
}

export function formatMeters(millimetres: number, digits = 2): string {
  return `${(millimetres / 1000).toFixed(digits)} m`
}

