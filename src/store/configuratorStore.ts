import { create } from 'zustand'
import { defaultConfiguration, getModel } from '../config/pergolaCatalog'
import { clampDimension, clampRoofAngle } from '../config/dimensionRules'
import {
  configurationService,
  readSharedConfiguration,
} from '../services/configurationService'
import type {
  CameraPreset,
  CameraProjection,
  DimensionKey,
  InstallationType,
  PergolaConfiguration,
  RoofType,
  SideElement,
  SideId,
} from '../types/pergola'
import { normalizeConfiguration } from '../utils/validation'
import { readCart, writeCart, type CartLine } from '../services/cartService'

interface ConfiguratorState {
  config: PergolaConfiguration
  loadedFromShare: boolean
  dismissShareNotice: () => void
  hasLocalSave: boolean
  projection: CameraProjection
  showGrid: boolean
  showDimensions: boolean
  preset: CameraPreset
  presetNonce: number
  quoteOpen: boolean
  viewerMode: '3d' | '2d'
  autoRotate: boolean
  activeView: CameraPreset
  zoomNonce: number
  zoomDirection: 1 | -1
  cart: CartLine[]
  cartOpen: boolean
  cartNotice: string | null
  arOpen: boolean
  arActive: boolean
  arError: string | null
  accountOpen: boolean
  searchOpen: boolean
  showFurniture: boolean
  atmosphere: 'day' | 'evening'
  setDimension: (key: DimensionKey, value: number) => void
  setInstallationType: (installationType: InstallationType) => void
  setFrameColor: (frameColor: string) => void
  setRoofColor: (roofColor: string) => void
  setProfileColor: (hex: string) => void
  setScreenColor: (screenColor: string) => void
  setRoofType: (roofType: RoofType) => void
  setRoofAngle: (roofAngle: number) => void
  setSideElement: (side: SideId, element: SideElement) => void
  setSideBlinds: (enabled: boolean) => void
  setAccessory: (key: keyof PergolaConfiguration['accessories'], value: boolean) => void
  setModel: (modelId: string) => void
  resetConfiguration: () => void
  saveConfiguration: () => { ok: true } | { ok: false; error: string }
  restoreConfiguration: () => boolean
  replaceConfiguration: (config: PergolaConfiguration) => void
  setProjection: (projection: CameraProjection) => void
  setShowGrid: (showGrid: boolean) => void
  setShowDimensions: (showDimensions: boolean) => void
  requestPreset: (preset: CameraPreset) => void
  requestZoom: (direction: 1 | -1) => void
  setAutoRotate: (autoRotate: boolean) => void
  setViewerMode: (mode: '3d' | '2d') => void
  openQuote: () => void
  closeQuote: () => void
  addToCart: () => void
  removeFromCart: (id: string) => void
  setCartOpen: (open: boolean) => void
  dismissCartNotice: () => void
  setArOpen: (open: boolean) => void
  setArActive: (active: boolean) => void
  setArError: (error: string | null) => void
  setAccountOpen: (open: boolean) => void
  setSearchOpen: (open: boolean) => void
  setShowFurniture: (showFurniture: boolean) => void
  setAtmosphere: (atmosphere: 'day' | 'evening') => void
}

function initialConfig(): { config: PergolaConfiguration; loadedFromShare: boolean } {
  const shared = readSharedConfiguration()
  if (shared) return { config: shared, loadedFromShare: true }
  return { config: defaultConfiguration, loadedFromShare: false }
}

const initial = initialConfig()

export const useConfiguratorStore = create<ConfiguratorState>((set, get) => ({
  config: initial.config,
  loadedFromShare: initial.loadedFromShare,
  hasLocalSave: configurationService.hasSaved(),
  projection: 'perspective',
  showGrid: false,
  showDimensions: false,
  preset: 'iso',
  presetNonce: 0,
  quoteOpen: false,
  viewerMode: '3d',
  autoRotate: false,
  activeView: 'iso',
  zoomNonce: 0,
  zoomDirection: 1,
  cart: readCart(),
  cartOpen: false,
  cartNotice: null,
  arOpen: false,
  arActive: false,
  arError: null,
  accountOpen: false,
  searchOpen: false,
  showFurniture: true,
  atmosphere: 'day',

  dismissShareNotice: () => set({ loadedFromShare: false }),

  setDimension: (key, value) =>
    set((state) => ({
      config: {
        ...state.config,
        dimensions: {
          ...state.config.dimensions,
          [key]: clampDimension(key, value),
        },
      },
    })),

  setInstallationType: (installationType) =>
    set((state) => ({
      config: normalizeConfiguration({ ...state.config, installationType }),
    })),

  setFrameColor: (frameColor) =>
    set((state) => ({ config: { ...state.config, frameColor } })),

  setRoofColor: (roofColor) =>
    set((state) => ({ config: { ...state.config, roofColor } })),

  setProfileColor: (hex) =>
    set((state) => ({
      config: { ...state.config, frameColor: hex, roofColor: hex },
    })),

  setScreenColor: (screenColor) =>
    set((state) => ({ config: { ...state.config, screenColor } })),

  setRoofType: (roofType) =>
    set((state) => ({
      config: normalizeConfiguration({ ...state.config, roofType }),
    })),

  setRoofAngle: (roofAngle) =>
    set((state) => ({
      config: { ...state.config, roofAngle: clampRoofAngle(roofAngle) },
    })),

  setSideElement: (side, element) =>
    set((state) => ({
      config: normalizeConfiguration({
        ...state.config,
        sideElements: { ...state.config.sideElements, [side]: element },
      }),
    })),

  setSideBlinds: (enabled) =>
    set((state) => ({
      config: normalizeConfiguration({
        ...state.config,
        sideElements: {
          ...state.config.sideElements,
          left: enabled
            ? 'zip-screen'
            : state.config.sideElements.left === 'zip-screen'
              ? 'open'
              : state.config.sideElements.left,
          right: enabled
            ? 'zip-screen'
            : state.config.sideElements.right === 'zip-screen'
              ? 'open'
              : state.config.sideElements.right,
        },
      }),
    })),

  setAccessory: (key, value) =>
    set((state) => ({
      config: normalizeConfiguration({
        ...state.config,
        accessories: { ...state.config.accessories, [key]: value },
      }),
    })),

  setModel: (modelId) => {
    if (!getModel(modelId)) return
    set((state) => ({
      config: normalizeConfiguration({ ...state.config, modelId }),
    }))
  },

  resetConfiguration: () => set({ config: defaultConfiguration }),

  saveConfiguration: () => {
    const result = configurationService.save(get().config)
    if (result.ok) set({ hasLocalSave: true })
    return result
  },

  restoreConfiguration: () => {
    const saved = configurationService.load()
    if (!saved) return false
    set({ config: saved })
    return true
  },

  replaceConfiguration: (config) => set({ config: normalizeConfiguration(config) }),

  setProjection: (projection) => set({ projection }),
  setShowGrid: (showGrid) => set({ showGrid }),
  setShowDimensions: (showDimensions) => set({ showDimensions }),
  requestPreset: (preset) =>
    set((state) => ({
      preset,
      activeView: preset,
      presetNonce: state.presetNonce + 1,
      viewerMode: preset === 'top' && state.viewerMode === '2d' ? '2d' : '3d',
      projection: preset === 'top' && state.viewerMode === '2d' ? 'orthographic' : 'perspective',
      autoRotate: preset === 'interior' ? false : state.autoRotate,
    })),
  requestZoom: (direction) =>
    set((state) => ({ zoomDirection: direction, zoomNonce: state.zoomNonce + 1 })),
  setAutoRotate: (autoRotate) => set({ autoRotate }),
  setViewerMode: (mode) =>
    set((state) => ({
      viewerMode: mode,
      projection: mode === '2d' ? 'orthographic' : 'perspective',
      showDimensions: mode === '2d',
      autoRotate: mode === '2d' ? false : state.autoRotate,
      preset: mode === '2d' ? 'top' : 'iso',
      activeView: mode === '2d' ? 'top' : 'iso',
      presetNonce: state.presetNonce + 1,
    })),
  openQuote: () => set({ quoteOpen: true }),
  closeQuote: () => set({ quoteOpen: false }),
  addToCart: () => {
    const config = get().config
    const line: CartLine = {
      id: `cart-${Date.now().toString(36)}`,
      addedAt: new Date().toISOString(),
      configuration: structuredClone(config),
    }
    const cart = [...get().cart, line]
    writeCart(cart)
    set({ cart, cartNotice: 'Konfigurimi u shtua në shportë.', cartOpen: true })
  },
  removeFromCart: (id) => {
    const cart = get().cart.filter((line) => line.id !== id)
    writeCart(cart)
    set({ cart })
  },
  setCartOpen: (cartOpen) => set({ cartOpen }),
  dismissCartNotice: () => set({ cartNotice: null }),
  setArOpen: (arOpen) => set({ arOpen }),
  setArActive: (arActive) => set({ arActive, arError: null }),
  setArError: (arError) => set({ arError }),
  setAccountOpen: (accountOpen) => set({ accountOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setShowFurniture: (showFurniture) => set({ showFurniture }),
  setAtmosphere: (atmosphere) => set({ atmosphere }),
}))
