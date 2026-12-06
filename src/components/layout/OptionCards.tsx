import { useConfiguratorStore } from '../../store/configuratorStore'

const cards = [
  { id: 'led', title: 'Sistemi i ndriçimit LED', target: 'ndricimi', tint: '#1d2833' },
  { id: 'weather', title: 'Mbrojtje nga moti', target: 'catia', tint: '#314155' },
  { id: 'blinds', title: 'Vjella anësore', target: 'opsionet', tint: '#4d5964' },
  { id: 'heat', title: 'Sistem ngrohjeje', target: 'opsionet', tint: '#6a3b2a' },
  { id: 'motor', title: 'Motor elektrik', target: 'opsionet', tint: '#243044' },
  { id: 'more', title: 'Aksesorë të tjerë', target: 'avancuara', tint: '#3e4a44' },
] as const

export function OptionCards() {
  const config = useConfiguratorStore((state) => state.config)
  const setAccessory = useConfiguratorStore((state) => state.setAccessory)
  const setRoofType = useConfiguratorStore((state) => state.setRoofType)
  const setSideBlinds = useConfiguratorStore((state) => state.setSideBlinds)

  const selected = (id: (typeof cards)[number]['id']) => {
    if (id === 'led') return config.accessories.ledLighting
    if (id === 'weather') return config.roofType === 'sandwich-panel'
    if (id === 'blinds') return config.sideElements.left === 'zip-screen' && config.sideElements.right === 'zip-screen'
    if (id === 'heat') return config.accessories.heating
    if (id === 'motor') return config.accessories.motorizedDrive
    return false
  }

  const activate = (id: (typeof cards)[number]['id'], target: string) => {
    if (id === 'led') setAccessory('ledLighting', true)
    if (id === 'weather') setRoofType('sandwich-panel')
    if (id === 'blinds') setSideBlinds(true)
    if (id === 'heat') setAccessory('heating', true)
    if (id === 'motor' && config.roofType !== 'sandwich-panel') setAccessory('motorizedDrive', true)
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <section id="mundesi" className="scroll-mt-24 mt-8">
      <h2 className="text-lg font-semibold text-ink">Më shumë mundësi për pergolën tënde</h2>
      <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
        {cards.map((card) => {
          const active = selected(card.id)
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => activate(card.id, card.target)}
              aria-pressed={card.id === 'more' ? undefined : active}
              className={`w-[168px] shrink-0 overflow-hidden rounded-xl border-2 bg-white text-left shadow-sm ${
                active ? 'border-[#1677FF]' : 'border-transparent hover:border-line'
              }`}
            >
              <span className="relative block h-24" style={{ background: card.tint }}>
                <CardArt id={card.id} />
                <span className="absolute left-2 top-2 rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-medium text-muted">
                  Skicë
                </span>
              </span>
              <span className="block px-2.5 py-2 text-xs font-medium leading-snug text-ink">{card.title}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function CardArt({ id }: { id: (typeof cards)[number]['id'] }) {
  if (id === 'led') {
    return (
      <svg viewBox="0 0 160 96" className="h-full w-full" aria-hidden="true">
        <rect x="16" y="58" width="128" height="8" fill="#d7dde3" />
        <rect x="24" y="60" width="112" height="3" fill="#ffe1a8" />
      </svg>
    )
  }
  if (id === 'heat') {
    return (
      <svg viewBox="0 0 160 96" className="h-full w-full" aria-hidden="true">
        <rect x="28" y="34" width="104" height="14" rx="3" fill="#2a3138" />
        <rect x="36" y="50" width="88" height="6" fill="#ffb067" />
      </svg>
    )
  }
  if (id === 'motor') {
    return (
      <svg viewBox="0 0 160 96" className="h-full w-full" aria-hidden="true">
        <rect x="58" y="28" width="28" height="46" rx="6" fill="#1c242c" />
        <circle cx="72" cy="70" r="6" fill="#8ea0b0" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 160 96" className="h-full w-full" aria-hidden="true">
      <polygon points="20,40 80,18 140,40 80,58" fill="#d5dbe1" />
      <rect x="28" y="42" width="6" height="28" fill="#e8edf1" />
      <rect x="126" y="42" width="6" height="28" fill="#e8edf1" />
    </svg>
  )
}
