import type { PergolaConfiguration } from '../types/pergola'
import { parseConfiguration } from '../utils/validation'

const STORAGE_KEY = 'alta-frame.configuration.v1'

export interface ConfigurationService {
  save(config: PergolaConfiguration): { ok: true } | { ok: false; error: string }
  load(): PergolaConfiguration | null
  hasSaved(): boolean
  encodeShare(config: PergolaConfiguration): string
  decodeShare(value: string): PergolaConfiguration | null
  exportName(config: PergolaConfiguration): string
}

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

export const configurationService: ConfigurationService = {
  save(config) {
    if (!canUseStorage()) return { ok: false, error: 'Local storage is not available.' }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
      return { ok: true }
    } catch {
      return { ok: false, error: 'The browser blocked local storage.' }
    }
  },

  load() {
    if (!canUseStorage()) return null
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) return null
      return parseConfiguration(JSON.parse(raw))
    } catch {
      return null
    }
  },

  hasSaved() {
    if (!canUseStorage()) return false
    return window.localStorage.getItem(STORAGE_KEY) !== null
  },

  encodeShare(config) {
    const bytes = new TextEncoder().encode(JSON.stringify(config))
    let binary = ''
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte)
    })
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
  },

  decodeShare(value) {
    try {
      const base64 = value.replace(/-/g, '+').replace(/_/g, '/')
      const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
      const binary = atob(padded)
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
      return parseConfiguration(JSON.parse(new TextDecoder().decode(bytes)))
    } catch {
      return null
    }
  },

  exportName(config) {
    const { width, depth, height } = config.dimensions
    return `alta-frame-${config.modelId}-${width}x${depth}x${height}.json`
  },
}

export function shareUrl(config: PergolaConfiguration): string {
  const encoded = configurationService.encodeShare(config)
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = ''
  url.searchParams.set('c', encoded)
  return url.toString()
}

export function readSharedConfiguration(): PergolaConfiguration | null {
  if (typeof window === 'undefined') return null
  const encoded = new URLSearchParams(window.location.search).get('c')
  if (!encoded) return null
  return configurationService.decodeShare(encoded)
}
