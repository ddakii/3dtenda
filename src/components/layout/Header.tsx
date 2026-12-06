import { useState } from 'react'
import { useConfiguratorStore } from '../../store/configuratorStore'
import { DialogShell } from './DialogShell'

const nav = [
  { id: 'kreu', label: 'Kreu' },
  { id: 'produkte', label: 'Produkte' },
  { id: 'konfigurator', label: '3D Konfigurator' },
  { id: 'rreth', label: 'Rreth Nesh' },
] as const

export function Header() {
  const loadedFromShare = useConfiguratorStore((state) => state.loadedFromShare)
  const dismissShareNotice = useConfiguratorStore((state) => state.dismissShareNotice)
  const [aboutOpen, setAboutOpen] = useState(false)

  const activate = (id: (typeof nav)[number]['id']) => {
    if (id === 'kreu') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (id === 'produkte') {
      document.getElementById('mundesi')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    if (id === 'konfigurator') {
      document.getElementById('konfigurator')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    if (id === 'rreth') setAboutOpen(true)
  }

  return (
    <header className="sticky top-0 z-30 bg-navy text-white">
      <div className="mx-auto flex max-w-[1440px] items-center gap-4 px-4 py-3 lg:px-6">
        <a href="#konfigurator" className="flex min-w-0 items-center gap-2.5">
          <Logo />
          <span className="min-w-0">
            <span className="block text-[15px] font-semibold leading-none tracking-wide">ALU DESIGN</span>
            <span className="mt-1 block truncate text-[11px] text-white/65">Pergola & Aluminum Solutions</span>
          </span>
        </a>

        <nav className="ml-6 hidden flex-1 items-center justify-center gap-7 lg:flex" aria-label="Kryesore">
          {nav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => activate(item.id)}
              className={`text-sm ${
                item.id === 'konfigurator'
                  ? 'border-b-2 border-white pb-1 font-semibold text-white'
                  : 'text-white/80 hover:text-white'
              }`}
              aria-current={item.id === 'konfigurator' ? 'page' : undefined}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <nav className="flex gap-4 overflow-x-auto px-4 pb-2.5 lg:hidden" aria-label="Kryesore">
        {nav.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => activate(item.id)}
            className={`shrink-0 text-sm ${
              item.id === 'konfigurator'
                ? 'border-b-2 border-white pb-0.5 font-semibold'
                : 'text-white/75'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {loadedFromShare && (
        <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-2 text-xs text-white/80 lg:px-6">
          <p>U hap një konfigurim i ndarë.</p>
          <button type="button" onClick={dismissShareNotice} className="font-medium text-white">
            Mbyll
          </button>
        </div>
      )}

      <DialogShell open={aboutOpen} title="Rreth nesh" onClose={() => setAboutOpen(false)}>
        <p>
          ALU DESIGN është emri i faqes në këtë konfigurator. Teksti i kompanisë, adresa dhe historiku
          do të plotësohen nga pronari para publikimit.
        </p>
      </DialogShell>
    </header>
  )
}

function Logo() {
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true">
      <path d="M6 30 18 5l12 25h-4.2L18 13.2 10.2 30H6Z" fill="#1264E8" />
      <path d="M14.2 23.2h7.6l-3.8-8.1-3.8 8.1Z" fill="#172638" />
    </svg>
  )
}
