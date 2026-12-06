import { X } from 'lucide-react'
import { useEffect } from 'react'
import { useConfiguratorStore } from '../../store/configuratorStore'
import { formatMeters } from '../../utils/format'

export function CartDrawer() {
  const open = useConfiguratorStore((state) => state.cartOpen)
  const cart = useConfiguratorStore((state) => state.cart)
  const notice = useConfiguratorStore((state) => state.cartNotice)
  const setCartOpen = useConfiguratorStore((state) => state.setCartOpen)
  const removeFromCart = useConfiguratorStore((state) => state.removeFromCart)
  const dismissCartNotice = useConfiguratorStore((state) => state.dismissCartNotice)
  const replaceConfiguration = useConfiguratorStore((state) => state.replaceConfiguration)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCartOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setCartOpen])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" className="absolute inset-0 bg-[#142033]/45" aria-label="Mbyll shportën" onClick={() => setCartOpen(false)} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 id="cart-title" className="text-lg font-semibold">
            Shporta
          </h2>
          <button type="button" onClick={() => setCartOpen(false)} className="rounded-lg p-1 text-muted hover:bg-canvas" aria-label="Mbyll">
            <X className="h-4 w-4" />
          </button>
        </div>
        {notice && (
          <p className="mx-4 mt-3 rounded-lg bg-[#e8f1ff] px-3 py-2 text-sm text-ink" role="status">
            {notice}
            <button type="button" onClick={dismissCartNotice} className="ml-2 font-medium text-brand">
              Fshih
            </button>
          </p>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <p className="text-sm text-muted">Shporta është bosh. Shtoni konfigurimin aktual nga paneli.</p>
          ) : (
            <ul className="space-y-3">
              {cart.map((line) => {
                const { width, depth, height } = line.configuration.dimensions
                return (
                  <li key={line.id} className="rounded-xl border border-line p-3">
                    <p className="text-sm font-semibold">Pergolë alumini</p>
                    <p className="mt-1 text-xs text-muted">
                      {formatMeters(width)} × {formatMeters(depth)} × {formatMeters(height)}
                    </p>
                    <div className="mt-2 flex gap-3 text-sm">
                      <button
                        type="button"
                        className="font-medium text-brand"
                        onClick={() => {
                          replaceConfiguration(line.configuration)
                          setCartOpen(false)
                        }}
                      >
                        Hap konfigurimin
                      </button>
                      <button type="button" className="text-muted hover:text-ink" onClick={() => removeFromCart(line.id)}>
                        Hiq
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  )
}
