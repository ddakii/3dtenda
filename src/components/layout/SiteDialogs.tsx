import { useState } from 'react'
import { startAR } from '../../services/arSession'
import { useConfiguratorStore } from '../../store/configuratorStore'
import { DialogShell } from './DialogShell'

const searchTargets = [
  { id: 'konfigurator', label: 'Pamja 3D' },
  { id: 'dimensionet', label: 'Dimensionet' },
  { id: 'ngjyra', label: 'Ngjyra e profileve' },
  { id: 'catia', label: 'Lloji i çatisë' },
  { id: 'ndricimi', label: 'Sistemi i ndriçimit' },
  { id: 'opsionet', label: 'Opsione shtesë' },
  { id: 'mundesi', label: 'Më shumë mundësi' },
]

export function SiteDialogs() {
  const searchOpen = useConfiguratorStore((state) => state.searchOpen)
  const accountOpen = useConfiguratorStore((state) => state.accountOpen)
  const arOpen = useConfiguratorStore((state) => state.arOpen)
  const setSearchOpen = useConfiguratorStore((state) => state.setSearchOpen)
  const setAccountOpen = useConfiguratorStore((state) => state.setAccountOpen)
  const setArOpen = useConfiguratorStore((state) => state.setArOpen)
  const arError = useConfiguratorStore((state) => state.arError)
  const setArError = useConfiguratorStore((state) => state.setArError)
  const [query, setQuery] = useState('')

  const results = searchTargets.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <>
      <DialogShell open={searchOpen} title="Kërko në faqe" onClose={() => setSearchOpen(false)}>
        <p>
          Kërkimi i katalogut nuk është i lidhur. Këtu mund të hidheni te seksionet e konfiguratorit.
        </p>
        <input
          className="field mt-3"
          value={query}
          placeholder="p.sh. ndriçimi"
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Filtro seksionet"
        />
        <ul className="mt-3 space-y-1">
          {results.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="w-full rounded-lg px-2 py-2 text-left text-ink hover:bg-canvas"
                onClick={() => {
                  setSearchOpen(false)
                  document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
              >
                {item.label}
              </button>
            </li>
          ))}
          {results.length === 0 && <li>Asnjë seksion nuk përputhet.</li>}
        </ul>
      </DialogShell>

      <DialogShell open={accountOpen} title="Llogaria" onClose={() => setAccountOpen(false)}>
        <p>
          Hyrja në llogari nuk është e lidhur. Konfigurimet dhe shporta ruhen lokalisht në këtë
          shfletues, te çelësat e ruajtjes së aplikacionit.
        </p>
      </DialogShell>

      <DialogShell open={arOpen} title="Shiko në AR" onClose={() => setArOpen(false)}>
        <p>Hape pergolën në hapësirën tënde. Lëvize telefonin derisa të shfaqet sipërfaqja dhe preke ekranin për ta vendosur.</p>
        {arError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{arError}</p>}
        <button
          type="button"
          className="mt-4 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0f57cc]"
          onClick={() => {
            setArError(null)
            void startAR().then(() => setArOpen(false)).catch((error: unknown) => {
              setArError(error instanceof Error ? error.message : 'AR nuk mund të nisej në këtë pajisje.')
            })
          }}
        >
          Nis AR
        </button>
      </DialogShell>
    </>
  )
}
