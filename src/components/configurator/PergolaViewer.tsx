import { Canvas } from '@react-three/fiber'
import { Component, type ReactNode } from 'react'
import { Box, Minus, Plus, RotateCcw, RotateCw } from 'lucide-react'
import * as THREE from 'three'
import { stopAR } from '../../services/arSession'
import { useConfiguratorStore } from '../../store/configuratorStore'
import type { CameraPreset } from '../../types/pergola'
import { PergolaScene } from './PergolaScene'

interface BoundaryState {
  error: Error | null
}

class ViewerErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
          <div className="flex h-full min-h-64 flex-col items-start justify-center gap-3 bg-[#e8eef4] px-6 text-ink">
          <p className="text-base font-semibold">Pamja 3D nuk u nis.</p>
          <p className="max-w-md text-sm text-muted">{this.state.error.message}</p>
          <button
            type="button"
            className="rounded-lg bg-ink px-3 py-2 text-sm text-white"
            onClick={() => this.setState({ error: null })}
          >
            Provo përsëri
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

const cycle: CameraPreset[] = ['front', 'corner', 'interior', 'top', 'iso']

const viewPresets: { id: CameraPreset; label: string; name: string }[] = [
  { id: 'iso', label: '3D', name: 'Pamja 3D' },
  { id: 'interior', label: 'Brenda', name: 'Pamja nga brenda' },
  { id: 'front', label: 'Përpara', name: 'Pamja nga përpara' },
  { id: 'top', label: 'Lart', name: 'Pamja nga lart' },
  { id: 'corner', label: 'Kënd', name: 'Pamja nga këndi' },
]

export function PergolaViewer() {
  const viewerMode = useConfiguratorStore((state) => state.viewerMode)
  const autoRotate = useConfiguratorStore((state) => state.autoRotate)
  const activeView = useConfiguratorStore((state) => state.activeView)
  const requestPreset = useConfiguratorStore((state) => state.requestPreset)
  const requestZoom = useConfiguratorStore((state) => state.requestZoom)
  const setAutoRotate = useConfiguratorStore((state) => state.setAutoRotate)
  const setViewerMode = useConfiguratorStore((state) => state.setViewerMode)
  const setArOpen = useConfiguratorStore((state) => state.setArOpen)
  const arActive = useConfiguratorStore((state) => state.arActive)

  const rotateView = () => {
    const index = cycle.indexOf(activeView)
    const next = cycle[(index + 1) % cycle.length] ?? 'front'
    requestPreset(next)
  }

  return (
    <ViewerErrorBoundary>
      <div
        id="pergola-viewer"
        className="viewer-shell relative h-[min(62vh,640px)] min-h-[340px] overflow-hidden rounded-2xl border border-line bg-[#e8eef4] shadow-sm"
      >
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [7.2, 4.2, 7.2], fov: 36 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
          }}
          onCreated={({ gl }) => {
            gl.shadowMap.enabled = true
            gl.shadowMap.type = THREE.PCFSoftShadowMap
          }}
        >
          <PergolaScene />
        </Canvas>

        <div className="absolute left-3 top-3 flex flex-col items-start gap-2">
          <div className="flex rounded-full bg-white p-1 shadow-sm">
            <ModeButton active={viewerMode === '3d'} onClick={() => setViewerMode('3d')}>
              3D
            </ModeButton>
            <ModeButton active={viewerMode === '2d'} onClick={() => setViewerMode('2d')}>
              2D
            </ModeButton>
          </div>
        </div>

        {arActive ? (
          <div className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-3 rounded-xl bg-white/95 p-3 shadow-lg">
            <p className="text-sm font-medium text-ink">Lëviz telefonin, pastaj prek sipërfaqen për ta vendosur pergolën.</p>
            <button type="button" onClick={() => void stopAR()} className="shrink-0 rounded-lg bg-ink px-3 py-2 text-sm font-semibold text-white">Mbyll AR</button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setArOpen(true)}
            className="absolute right-3 top-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-medium text-ink shadow-sm hover:bg-canvas"
          >
            <Box className="h-4 w-4" />
            Shiko në AR
          </button>
        )}

        <div className="absolute left-3 top-1/2 flex -translate-y-1/2 flex-col gap-2">
          <RoundButton
            label="Rivendos kamerën"
            onClick={() => {
              setAutoRotate(false)
              requestPreset('iso')
            }}
          >
            <RotateCcw className="h-4 w-4" />
          </RoundButton>
          <RoundButton label="Ndrysho këndin" onClick={rotateView}>
            <RotateCw className="h-4 w-4" />
          </RoundButton>
          <RoundButton label="Zmadho" onClick={() => requestZoom(1)}>
            <Plus className="h-4 w-4" />
          </RoundButton>
          <RoundButton label="Zvogëlo" onClick={() => requestZoom(-1)}>
            <Minus className="h-4 w-4" />
          </RoundButton>
        </div>

        <div className="absolute bottom-14 left-1/2 flex max-w-[calc(100%-5.5rem)] -translate-x-1/2 gap-1 overflow-x-auto rounded-full bg-white/95 p-1 shadow-sm">
          {viewPresets.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.name}
              aria-pressed={activeView === item.id && viewerMode === '3d'}
              onClick={() => {
                setAutoRotate(false)
                requestPreset(item.id)
              }}
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                activeView === item.id && viewerMode === '3d' ? 'bg-brand text-white' : 'text-ink hover:bg-canvas'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          aria-pressed={autoRotate}
          onClick={() => setAutoRotate(!autoRotate)}
          disabled={viewerMode === '2d' || activeView === 'interior'}
          className={`absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium shadow-md disabled:cursor-not-allowed disabled:opacity-50 ${
            autoRotate ? 'bg-brand text-white' : 'bg-[#1c2836] text-white'
          }`}
        >
          <RotateCw className={`h-4 w-4 ${autoRotate ? 'animate-spin' : ''}`} />
          Rrotullo 360°
        </button>

        <p className="pointer-events-none absolute bottom-4 left-3 hidden max-w-[9rem] text-[10px] leading-snug text-ink/70 sm:block">
          Vizualizim i përafërt, jo vizatim konstruktiv.
        </p>
      </div>
    </ViewerErrorBoundary>
  )
}

function ModeButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${
        active ? 'bg-brand text-white' : 'text-ink hover:bg-canvas'
      }`}
    >
      {children}
    </button>
  )
}

function RoundButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink shadow-sm hover:bg-canvas"
    >
      {children}
    </button>
  )
}
