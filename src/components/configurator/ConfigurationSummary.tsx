import { useRef, useState } from 'react'
import { Copy, Download, RotateCcw, Save, Upload } from 'lucide-react'
import { finishName, frameFinishes, screenFinishes } from '../../config/materials'
import { installationLabels, roofTypeLabels, sideElementLabels, sideLabels } from '../../config/labels'
import { getModel, pergolaCatalog } from '../../config/pergolaCatalog'
import { configurationService, shareUrl } from '../../services/configurationService'
import { useConfiguratorStore } from '../../store/configuratorStore'
import { SIDE_IDS } from '../../types/pergola'
import { formatMeters } from '../../utils/format'
import { parseConfiguration } from '../../utils/validation'
import { buildLayout } from '../../utils/geometry'
import { PanelSection } from './controls'

export function ConfigurationSummary() {
  const config = useConfiguratorStore((state) => state.config)
  const hasLocalSave = useConfiguratorStore((state) => state.hasLocalSave)
  const resetConfiguration = useConfiguratorStore((state) => state.resetConfiguration)
  const saveConfiguration = useConfiguratorStore((state) => state.saveConfiguration)
  const restoreConfiguration = useConfiguratorStore((state) => state.restoreConfiguration)
  const replaceConfiguration = useConfiguratorStore((state) => state.replaceConfiguration)
  const [message, setMessage] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const model = getModel(config.modelId) ?? pergolaCatalog[0]
  const layout = buildLayout(config)
  const angleLabel =
    config.roofType === 'fixed-slats' ? 'Closed' : `${config.roofAngle}°`

  const onSave = () => {
    const result = saveConfiguration()
    setMessage(result.ok ? 'Saved in this browser.' : result.error)
  }

  const onRestore = () => {
    const restored = restoreConfiguration()
    setMessage(restored ? 'Restored the saved configuration.' : 'No saved configuration was found.')
  }

  const onShare = async () => {
    const url = shareUrl(config)
    try {
      await navigator.clipboard.writeText(url)
      setMessage('Share link copied.')
    } catch {
      setMessage(url)
    }
  }

  const onExport = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = configurationService.exportName(config)
    link.click()
    URL.revokeObjectURL(url)
    setMessage('Configuration file downloaded.')
  }

  const onImport = async (file: File | undefined) => {
    if (!file) return
    try {
      const parsed = parseConfiguration(JSON.parse(await file.text()))
      if (!parsed) {
        setMessage('That file is not a valid configuration.')
        return
      }
      replaceConfiguration(parsed)
      setMessage('Imported configuration.')
    } catch {
      setMessage('That file could not be read.')
    }
  }

  return (
    <PanelSection title="Summary">
      <dl id="summary" aria-live="polite" className="space-y-3 text-sm">
        <Row label="Model" value={model.name} />
        <Row
          label="Size"
          value={`${formatMeters(config.dimensions.width)} × ${formatMeters(config.dimensions.depth)} × ${formatMeters(config.dimensions.height)}`}
        />
        <Row label="Installation" value={installationLabels[config.installationType]} />
        <Row label="Frame" value={finishName(frameFinishes, config.frameColor)} />
        <Row label="Roof" value={`${roofTypeLabels[config.roofType]} · ${finishName(frameFinishes, config.roofColor)} · ${angleLabel}`} />
        <Row label="Structure" value={`${layout.posts.length} posts · ${layout.slats.length} slats`} />
        {SIDE_IDS.map((side) => (
          <Row
            key={side}
            label={sideLabels[side]}
            value={
              side === 'rear' && config.installationType === 'wall-mounted'
                ? 'Supporting wall'
                : sideElementLabels[config.sideElements[side]]
            }
          />
        ))}
        {config.sideElements.front === 'zip-screen' ||
        config.sideElements.left === 'zip-screen' ||
        config.sideElements.right === 'zip-screen' ||
        config.sideElements.rear === 'zip-screen' ? (
          <Row label="Fabric" value={finishName(screenFinishes, config.screenColor)} />
        ) : null}
        <Row label="LED lighting" value={config.accessories.ledLighting ? 'Yes' : 'No'} />
        <Row label="Additional posts" value={config.accessories.additionalPosts ? 'Yes' : 'No'} />
        <Row label="Motor housing" value={config.accessories.motorizedDrive ? 'Yes' : 'No'} />
        <Row label="Brackets" value={config.accessories.decorativeBrackets ? 'Yes' : 'No'} />
      </dl>

      {layout.notices.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs leading-relaxed text-copper">
          {layout.notices.map((notice) => (
            <li key={notice}>{notice}</li>
          ))}
        </ul>
      )}

      <details className="mt-2 rounded-lg border border-line px-3 py-2">
        <summary className="cursor-pointer text-sm font-medium">Configuration JSON</summary>
        <pre className="mt-2 max-h-40 overflow-auto text-[11px] leading-relaxed text-muted">
          {JSON.stringify(config, null, 2)}
        </pre>
      </details>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Action icon={RotateCcw} label={confirmReset ? 'Confirm reset' : 'Reset'} onClick={() => {
          if (!confirmReset) {
            setConfirmReset(true)
            window.setTimeout(() => setConfirmReset(false), 2500)
            return
          }
          resetConfiguration()
          setConfirmReset(false)
          setMessage('Configuration reset. A saved copy is unchanged.')
        }} />
        <Action icon={Save} label="Save" onClick={onSave} />
        <Action icon={Upload} label="Restore" disabled={!hasLocalSave} onClick={onRestore} />
        <Action icon={Copy} label="Share link" onClick={() => void onShare()} />
        <Action icon={Download} label="Export" onClick={onExport} />
        <Action icon={Upload} label="Import" onClick={() => fileRef.current?.click()} />
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={(event) => {
          void onImport(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      {message && <p className="mt-3 text-xs leading-relaxed text-muted">{message}</p>}
    </PanelSection>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  )
}

function Action({
  icon: Icon,
  label,
  onClick,
  disabled,
}: {
  icon: typeof Save
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-2 py-2 text-xs font-medium hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  )
}
