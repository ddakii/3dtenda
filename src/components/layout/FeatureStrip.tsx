import { Settings2, ShieldCheck, Truck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { featureHighlights } from '../../config/storefront'

const icons: Record<(typeof featureHighlights)[number]['id'], LucideIcon> = {
  custom: Settings2,
  materials: ShieldCheck,
  delivery: Truck,
}

export function FeatureStrip() {
  return (
    <section className="mt-4 grid gap-4 rounded-2xl border border-line bg-white px-4 py-4 sm:grid-cols-2 xl:grid-cols-3">
      {featureHighlights.map((item, index) => {
        const Icon = icons[item.id]
        return (
          <div
            key={item.id}
            className={`flex gap-3 ${index > 0 ? 'xl:border-l xl:border-line xl:pl-4' : ''}`}
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-ink">{item.title}</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">{item.text}</p>
            </div>
          </div>
        )
      })}
    </section>
  )
}
