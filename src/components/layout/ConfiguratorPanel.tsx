import { Check, Minus, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { dimensionLimits, roofAngleLimits } from '../../config/dimensionRules'
import { installationLabels, sideElementLabels, sideLabels } from '../../config/labels'
import { screenFinishes } from '../../config/materials'
import { profileColors } from '../../config/storefront'
import { configurationService, shareUrl } from '../../services/configurationService'
import { useConfiguratorStore } from '../../store/configuratorStore'
import { SIDE_ELEMENTS, SIDE_IDS, type DimensionKey, type SideElement } from '../../types/pergola'
import { parseConfiguration } from '../../utils/validation'

export function ConfiguratorPanel() {
  const config = useConfiguratorStore((state) => state.config)
  const setProfileColor = useConfiguratorStore((state) => state.setProfileColor)
  const setRoofType = useConfiguratorStore((state) => state.setRoofType)
  const setAccessory = useConfiguratorStore((state) => state.setAccessory)
  const setSideBlinds = useConfiguratorStore((state) => state.setSideBlinds)
  const addToCart = useConfiguratorStore((state) => state.addToCart)
  const blindsOn = config.sideElements.left === 'zip-screen' && config.sideElements.right === 'zip-screen'
  const motorLocked = config.roofType === 'sandwich-panel'

  return (
    <aside className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm lg:sticky lg:top-[4.75rem] lg:max-h-[calc(100dvh-5.75rem)]">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <h1 className="text-xl font-semibold tracking-tight text-ink">Konfiguro Pergolën Tënde</h1>
        <p className="mt-1 text-sm text-muted">Zgjidh opsionet dhe shiko ndryshimet në kohë reale.</p>

        <Section id="dimensionet" index={1} title="Dimensionet">
          <div className="grid grid-cols-2 gap-3">
            <MeterField label="Gjatësia (m)" dimension="width" />
            <MeterField label="Gjerësia (m)" dimension="depth" />
          </div>
          <div className="mt-3 max-w-[calc(50%-0.375rem)]">
            <MeterField label="Lartësia (m)" dimension="height" />
          </div>
        </Section>

        <Section id="ngjyra" index={2} title="Ngjyra e profileve">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {profileColors.map((color) => {
              const selected = config.frameColor.toLowerCase() === color.hex.toLowerCase()
              return (
                <button
                  key={color.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setProfileColor(color.hex)}
                  className="w-[68px] shrink-0 text-center"
                >
                  <span
                    className={`relative mx-auto flex h-11 w-11 items-center justify-center rounded-lg border ${
                      selected ? 'border-[#1677FF] ring-2 ring-[#1677FF]' : 'border-line'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  >
                    {selected && (
                      <Check className={`h-4 w-4 ${color.id === 'white' || color.id === 'light-gray' ? 'text-ink' : 'text-white'}`} />
                    )}
                  </span>
                  <span className="mt-1 block text-[11px] leading-tight text-muted">{color.name}</span>
                </button>
              )
            })}
          </div>
        </Section>

        <Section id="catia" index={3} title="Lloji i çatisë">
          <div className="grid grid-cols-2 gap-2">
            <ChoiceCard
              selected={config.roofType === 'adjustable-slats'}
              title="Lamela alumini (e hapshme)"
              onClick={() => setRoofType('adjustable-slats')}
              art="slats"
            />
            <ChoiceCard
              selected={config.roofType === 'sandwich-panel'}
              title="Çati e mbuluar (panel sandwich)"
              onClick={() => setRoofType('sandwich-panel')}
              art="panel"
            />
          </div>
        </Section>

        <Section id="ndricimi" index={4} title="Sistemi i ndriçimit">
          <div className="grid grid-cols-2 gap-2">
            <ChoiceCard
              selected={config.accessories.ledLighting}
              title="LED (i integruar)"
              onClick={() => setAccessory('ledLighting', true)}
              art="led"
            />
            <ChoiceCard
              selected={!config.accessories.ledLighting}
              title="Pa ndriçim"
              onClick={() => setAccessory('ledLighting', false)}
              art="dark"
            />
          </div>
        </Section>

        <Section id="opsionet" index={5} title="Opsione shtesë">
          <CheckRow
            label="Vjella anësore (deetë)"
            checked={blindsOn}
            onChange={setSideBlinds}
          />
          <CheckRow
            label="Sistem ngrohjeje"
            checked={config.accessories.heating}
            onChange={(value) => setAccessory('heating', value)}
          />
          <CheckRow
            label="Motor elektrik (me telekomandë)"
            checked={config.accessories.motorizedDrive}
            disabled={motorLocked}
            hint={motorLocked ? 'Nuk aplikohet te paneli sandwich.' : undefined}
            onChange={(value) => setAccessory('motorizedDrive', value)}
          />
        </Section>

        <AdvancedOptions />
      </div>

      <div className="border-t border-line bg-white px-4 py-3">
        <button
          type="button"
          onClick={addToCart}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-[#0f57cc]"
        >
          Shto konfigurimin
        </button>
      </div>
    </aside>
  )
}

function Section({
  id,
  index,
  title,
  children,
}: {
  id: string
  index: number
  title: string
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-28 mt-4 border-t border-line pt-3">
      <h2 className="text-sm font-semibold text-ink">
        {index}. {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function MeterField({ label, dimension }: { label: string; dimension: DimensionKey }) {
  const value = useConfiguratorStore((state) => state.config.dimensions[dimension])
  const setDimension = useConfiguratorStore((state) => state.setDimension)
  const [draft, setDraft] = useState<string | null>(null)
  const limits = dimensionLimits[dimension]
  const shown = draft ?? (value / 1000).toFixed(2)

  const commit = (raw: string) => {
    const parsed = Number(raw.replace(',', '.'))
    if (Number.isFinite(parsed)) setDimension(dimension, Math.round(parsed * 1000))
    setDraft(null)
  }

  return (
    <label className="block">
      <span className="mb-1.5 block text-xs text-muted">{label}</span>
      <span className="flex h-10 items-center rounded-lg border border-line bg-white">
        <button
          type="button"
          aria-label={`Zvogëlo ${label}`}
          disabled={value <= limits.min}
          onClick={() => {
            setDraft(null)
            setDimension(dimension, value - limits.step)
          }}
          className="flex h-full w-9 items-center justify-center text-muted hover:text-ink disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <input
          inputMode="decimal"
          aria-label={label}
          className="w-full bg-transparent text-center text-sm font-medium outline-none"
          value={shown}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => commit(shown)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.currentTarget.blur()
            }
          }}
        />
        <button
          type="button"
          aria-label={`Rrit ${label}`}
          disabled={value >= limits.max}
          onClick={() => {
            setDraft(null)
            setDimension(dimension, value + limits.step)
          }}
          className="flex h-full w-9 items-center justify-center text-muted hover:text-ink disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </span>
    </label>
  )
}

function ChoiceCard({
  selected,
  title,
  onClick,
  art,
}: {
  selected: boolean
  title: string
  onClick: () => void
  art: 'slats' | 'panel' | 'led' | 'dark'
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`overflow-hidden rounded-xl border bg-white text-left transition hover:border-[#1677FF] ${
        selected ? 'border-[#1677FF] ring-1 ring-[#1677FF]' : 'border-line'
      }`}
    >
      <span className="block h-10 bg-[#eef3f8]">
        <CardSketch art={art} />
      </span>
      <span className="flex items-start gap-1.5 px-2 py-2">
        <span
          className={`mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full border ${
            selected ? 'border-brand bg-brand' : 'border-line'
          }`}
        />
        <span className="text-[11px] font-medium leading-tight text-ink">{title}</span>
      </span>
    </button>
  )
}

function CardSketch({ art }: { art: 'slats' | 'panel' | 'led' | 'dark' }) {
  if (art === 'panel') {
    return (
      <svg viewBox="0 0 120 56" className="h-full w-full" aria-hidden="true">
        <rect x="16" y="16" width="88" height="24" fill="#e7ebef" stroke="#9aa6b2" />
        <path d="M60 16v24" stroke="#9aa6b2" />
      </svg>
    )
  }
  if (art === 'led') {
    return (
      <svg viewBox="0 0 120 56" className="h-full w-full" aria-hidden="true">
        <rect x="14" y="24" width="92" height="8" fill="#2c353d" />
        <rect x="20" y="26" width="80" height="3" fill="#ffe1a8" />
      </svg>
    )
  }
  if (art === 'dark') {
    return (
      <svg viewBox="0 0 120 56" className="h-full w-full" aria-hidden="true">
        <rect x="14" y="24" width="92" height="8" fill="#2c353d" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 120 56" className="h-full w-full" aria-hidden="true">
      {Array.from({ length: 8 }, (_, index) => (
        <rect key={index} x={16 + index * 11} y={18} width="7" height="20" fill="#2c353d" />
      ))}
    </svg>
  )
}

function CheckRow({
  label,
  checked,
  disabled,
  hint,
  onChange,
}: {
  label: string
  checked: boolean
  disabled?: boolean
  hint?: string
  onChange: (value: boolean) => void
}) {
  return (
    <label className={`flex items-start justify-between gap-3 border-b border-line py-2.5 last:border-b-0 ${disabled ? 'opacity-50' : ''}`}>
      <span className="flex items-start gap-2">
        <input
          type="checkbox"
          className="mt-0.5 h-4 w-4 accent-brand"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span>
          <span className="block text-sm text-ink">{label}</span>
          {hint && <span className="block text-[11px] text-muted">{hint}</span>}
        </span>
      </span>
    </label>
  )
}

function AdvancedOptions() {
  const config = useConfiguratorStore((state) => state.config)
  const setInstallationType = useConfiguratorStore((state) => state.setInstallationType)
  const setRoofAngle = useConfiguratorStore((state) => state.setRoofAngle)
  const setSideElement = useConfiguratorStore((state) => state.setSideElement)
  const setScreenColor = useConfiguratorStore((state) => state.setScreenColor)
  const setAccessory = useConfiguratorStore((state) => state.setAccessory)
  const showGrid = useConfiguratorStore((state) => state.showGrid)
  const showDimensions = useConfiguratorStore((state) => state.showDimensions)
  const setShowGrid = useConfiguratorStore((state) => state.setShowGrid)
  const setShowDimensions = useConfiguratorStore((state) => state.setShowDimensions)
  const saveConfiguration = useConfiguratorStore((state) => state.saveConfiguration)
  const restoreConfiguration = useConfiguratorStore((state) => state.restoreConfiguration)
  const resetConfiguration = useConfiguratorStore((state) => state.resetConfiguration)
  const replaceConfiguration = useConfiguratorStore((state) => state.replaceConfiguration)
  const openQuote = useConfiguratorStore((state) => state.openQuote)
  const [message, setMessage] = useState<string | null>(null)
  const angleLocked = config.roofType !== 'adjustable-slats'

  return (
    <details id="avancuara" className="scroll-mt-28 mt-5 rounded-xl border border-line px-3 py-2">
      <summary className="cursor-pointer text-sm font-semibold text-ink">Opsione të avancuara</summary>
      <div className="mt-3 space-y-3 pb-2 text-sm">
        <div>
          <p className="mb-1.5 text-xs text-muted">Montimi</p>
          <div className="grid grid-cols-2 gap-2">
            {(['freestanding', 'wall-mounted'] as const).map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={config.installationType === type}
                onClick={() => setInstallationType(type)}
                className={`rounded-lg border px-2 py-2 text-xs font-medium ${
                  config.installationType === type ? 'border-[#1677FF] text-brand' : 'border-line'
                }`}
              >
                {installationLabels[type]}
              </button>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="mb-1 flex justify-between text-xs text-muted">
            <span>Këndi i lamelave</span>
            <span>{angleLocked ? '0°' : `${config.roofAngle}°`}</span>
          </span>
          <input
            type="range"
            min={roofAngleLimits.min}
            max={roofAngleLimits.max}
            step={roofAngleLimits.step}
            disabled={angleLocked}
            value={angleLocked ? 0 : config.roofAngle}
            onChange={(event) => setRoofAngle(Number(event.target.value))}
            className="w-full"
          />
        </label>

        <div className="grid gap-2">
          {SIDE_IDS.map((side) => {
            const locked = side === 'rear' && config.installationType === 'wall-mounted'
            return (
              <label key={side} className="grid grid-cols-[5.5rem_1fr] items-center gap-2">
                <span className="text-xs text-muted">{sideLabels[side]}</span>
                <select
                  className="field py-1.5 text-xs"
                  disabled={locked}
                  value={config.sideElements[side]}
                  onChange={(event) => setSideElement(side, event.target.value as SideElement)}
                >
                  {SIDE_ELEMENTS.map((element) => (
                    <option key={element} value={element}>
                      {sideElementLabels[element]}
                    </option>
                  ))}
                </select>
              </label>
            )
          })}
        </div>

        <div>
          <p className="mb-1.5 text-xs text-muted">Ngjyra e vjellave</p>
          <div className="flex gap-2">
            {screenFinishes.map((finish) => {
              const selected = config.screenColor.toLowerCase() === finish.hex.toLowerCase()
              return (
                <button
                  key={finish.id}
                  type="button"
                  title={finish.name}
                  aria-label={finish.name}
                  aria-pressed={selected}
                  onClick={() => setScreenColor(finish.hex)}
                  className={`h-7 w-7 rounded-full border ${selected ? 'border-[#1677FF] ring-2 ring-[#1677FF]' : 'border-line'}`}
                  style={{ backgroundColor: finish.hex }}
                />
              )
            })}
          </div>
        </div>

        <label className="flex items-center justify-between gap-3">
          <span>Shtylla shtesë</span>
          <input
            type="checkbox"
            className="h-4 w-4 accent-brand"
            checked={config.accessories.additionalPosts}
            onChange={(event) => setAccessory('additionalPosts', event.target.checked)}
          />
        </label>
        <label className="flex items-center justify-between gap-3">
          <span>Mbajtëse dekorative</span>
          <input
            type="checkbox"
            className="h-4 w-4 accent-brand"
            checked={config.accessories.decorativeBrackets}
            onChange={(event) => setAccessory('decorativeBrackets', event.target.checked)}
          />
        </label>
        <label className="flex items-center justify-between gap-3">
          <span>Rrjetë në dysheme</span>
          <input
            type="checkbox"
            className="h-4 w-4 accent-brand"
            checked={showGrid}
            onChange={(event) => setShowGrid(event.target.checked)}
          />
        </label>
        <label className="flex items-center justify-between gap-3">
          <span>Kuotat në model</span>
          <input
            type="checkbox"
            className="h-4 w-4 accent-brand"
            checked={showDimensions}
            onChange={(event) => setShowDimensions(event.target.checked)}
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded-lg border border-line px-2.5 py-1.5 text-xs" onClick={() => {
            const result = saveConfiguration()
            setMessage(result.ok ? 'U ruajt në këtë shfletues.' : result.error)
          }}>
            Ruaj
          </button>
          <button type="button" className="rounded-lg border border-line px-2.5 py-1.5 text-xs" onClick={() => {
            setMessage(restoreConfiguration() ? 'U rikthye konfigurimi i ruajtur.' : 'Nuk u gjet konfigurim i ruajtur.')
          }}>
            Rikthe
          </button>
          <button type="button" className="rounded-lg border border-line px-2.5 py-1.5 text-xs" onClick={() => {
            resetConfiguration()
            setMessage('Konfigurimi u kthye te parazgjedhja.')
          }}>
            Fillo nga e para
          </button>
          <button
            type="button"
            className="rounded-lg border border-line px-2.5 py-1.5 text-xs"
            onClick={() => {
              const url = shareUrl(config)
              void navigator.clipboard.writeText(url).then(
                () => setMessage('Lidhja u kopjua.'),
                () => setMessage(url),
              )
            }}
          >
            Kopjo lidhjen
          </button>
          <button
            type="button"
            className="rounded-lg border border-line px-2.5 py-1.5 text-xs"
            onClick={() => {
              const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const link = document.createElement('a')
              link.href = url
              link.download = configurationService.exportName(config)
              link.click()
              URL.revokeObjectURL(url)
              setMessage('Skedari JSON u shkarkua.')
            }}
          >
            Eksporto JSON
          </button>
          <label className="rounded-lg border border-line px-2.5 py-1.5 text-xs">
            Importo
            <input
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0]
                event.target.value = ''
                if (!file) return
                try {
                  const parsed = parseConfiguration(JSON.parse(await file.text()))
                  if (!parsed) {
                    setMessage('Skedari nuk është konfigurim i vlefshëm.')
                    return
                  }
                  replaceConfiguration(parsed)
                  setMessage('Konfigurimi u importua.')
                } catch {
                  setMessage('Skedari nuk u lexua.')
                }
              }}
            />
          </label>
        </div>
        {message && <p className="text-xs text-muted">{message}</p>}
        <button type="button" onClick={openQuote} className="text-sm font-semibold text-brand">
          Kërko ofertë
        </button>
      </div>
    </details>
  )
}
