import type { PergolaConfiguration } from '../types/pergola'

const CART_KEY = 'alta-frame.cart.v1'

export interface CartLine {
  id: string
  addedAt: string
  configuration: PergolaConfiguration
}

export function readCart(): CartLine[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(CART_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as CartLine[]) : []
  } catch {
    return []
  }
}

export function writeCart(lines: CartLine[]): void {
  window.localStorage.setItem(CART_KEY, JSON.stringify(lines))
}
