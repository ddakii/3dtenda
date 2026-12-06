import { useConfiguratorStore } from '../../store/configuratorStore'
import type { CameraPreset } from '../../types/pergola'

const shots: { id: CameraPreset; label: string }[] = [
  { id: 'iso', label: 'Perspektivë përpara' },
  { id: 'interior', label: 'Pamja nga brenda' },
  { id: 'front', label: 'Pamje përpara' },
  { id: 'side', label: 'Perspektivë anësore' },
  { id: 'top', label: 'Pamje nga lart' },
  { id: 'roof', label: 'Detaj i çatisë' },
  { id: 'lighting', label: 'Detaj i ndriçimit LED' },
]

export function ThumbnailGallery() {
  const activeView = useConfiguratorStore((state) => state.activeView)
  const frameColor = useConfiguratorStore((state) => state.config.frameColor)
  const requestPreset = useConfiguratorStore((state) => state.requestPreset)

  return (
    <div className="mt-3 flex gap-3 overflow-x-auto pb-1" aria-label="Këndet e pamjes">
      {shots.map((shot) => {
        const selected = activeView === shot.id
        return (
          <button
            key={shot.id}
            type="button"
            onClick={() => requestPreset(shot.id)}
            aria-pressed={selected}
            className={`w-[148px] shrink-0 overflow-hidden rounded-xl border-2 bg-white text-left shadow-sm transition ${
              selected ? 'border-[#1677FF]' : 'border-transparent hover:border-line'
            }`}
          >
            <Sketch variant={shot.id} color={frameColor} />
            <span className="block px-2 py-1.5 text-[11px] font-medium leading-tight text-ink">{shot.label}</span>
          </button>
        )
      })}
    </div>
  )
}

function Sketch({ variant, color }: { variant: CameraPreset; color: string }) {
  return (
    <svg viewBox="0 0 160 96" className="h-[84px] w-full bg-[#d7e4f2]" aria-hidden="true">
      <text x="8" y="14" fill="#64748b" fontSize="8">
        Skicë
      </text>
      {variant === 'top' ? (
        <g transform="translate(28 24)">
          <rect width="104" height="52" fill={color} />
          <rect x="8" y="6" width="88" height="40" fill="#8ea0b0" />
          {Array.from({ length: 6 }, (_, index) => (
            <rect key={index} x={12} y={10 + index * 6} width="80" height="2" fill={color} />
          ))}
        </g>
      ) : variant === 'front' ? (
        <g transform="translate(22 28)">
          <rect x="0" y="8" width="8" height="48" fill={color} />
          <rect x="108" y="8" width="8" height="48" fill={color} />
          <rect x="0" y="4" width="116" height="8" fill={color} />
          {Array.from({ length: 8 }, (_, index) => (
            <rect key={index} x={10 + index * 12} y="16" width="8" height="4" fill="#24303a" />
          ))}
        </g>
      ) : variant === 'roof' ? (
        <g transform="translate(18 22)">
          {Array.from({ length: 7 }, (_, index) => (
            <rect key={index} x={index * 18} y={index % 2 === 0 ? 8 : 18} width="14" height="36" rx="2" fill={color} />
          ))}
        </g>
      ) : variant === 'interior' ? (
        <g>
          <rect x="18" y="16" width="124" height="8" fill={color} />
          {Array.from({ length: 6 }, (_, index) => (
            <rect key={index} x={26 + index * 18} y="30" width="8" height="26" fill={color} />
          ))}
          <rect x="22" y="64" width="116" height="3" fill="#ffe1a8" />
        </g>
      ) : variant === 'lighting' ? (
        <g>
          <rect x="18" y="58" width="124" height="10" fill={color} />
          <rect x="28" y="60" width="104" height="3" fill="#ffe1a8" />
          <rect x="24" y="30" width="112" height="8" fill={color} />
          <rect x="34" y="32" width="92" height="2" fill="#ffe1a8" />
        </g>
      ) : (
        <g transform={variant === 'side' ? 'translate(36 22)' : 'translate(24 26)'}>
          <polygon points="8,28 70,8 118,28 56,48" fill={color} />
          <polygon points="8,28 8,62 56,82 56,48" fill="#2c353d" />
          <polygon points="56,48 56,82 118,62 118,28" fill="#3d474f" />
          <rect x="20" y="40" width="6" height="28" fill={color} />
          <rect x="96" y="34" width="6" height="28" fill={color} />
        </g>
      )}
    </svg>
  )
}
