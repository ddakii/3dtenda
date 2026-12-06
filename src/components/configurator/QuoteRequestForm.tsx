import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { getModel, pergolaCatalog } from '../../config/pergolaCatalog'
import { installationLabels, roofTypeLabels } from '../../config/labels'
import { quoteService } from '../../services/quoteService'
import { useConfiguratorStore } from '../../store/configuratorStore'
import type { QuoteReceipt } from '../../types/pergola'
import { formatMeters } from '../../utils/format'
import { quoteFormSchema, type QuoteFormValues } from '../../utils/validation'

export function QuoteRequestForm() {
  const open = useConfiguratorStore((state) => state.quoteOpen)
  const closeQuote = useConfiguratorStore((state) => state.closeQuote)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [receipt, setReceipt] = useState<QuoteReceipt | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      fullName: '',
      company: '',
      email: '',
      phone: '',
      location: '',
      notes: '',
    },
  })

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    if (open) return
    setReceipt(null)
    setSubmitError(null)
    form.reset()
  }, [open, form])

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitError(null)
    try {
      const configuration = useConfiguratorStore.getState().config
      const next = await quoteService.submit({ contact: values, configuration })
      setReceipt(next)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Kërkesa nuk u ruajt në këtë shfletues.')
    }
  })

  const downloadReceipt = () => {
    if (!receipt) return
    const blob = new Blob([JSON.stringify(receipt, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${receipt.reference}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="quote-title"
      className="w-full max-w-xl"
      onClose={closeQuote}
      onCancel={(event) => {
        event.preventDefault()
        closeQuote()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) closeQuote()
      }}
    >
      <div className="max-h-[calc(100vh-2rem)] overflow-auto rounded-2xl bg-panel p-5 shadow-xl ring-1 ring-black/10 sm:p-6">
        {receipt ? (
          <Confirmation receipt={receipt} onClose={closeQuote} onDownload={downloadReceipt} />
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Ofertë</p>
            <h2 id="quote-title" className="mt-1 text-2xl font-semibold tracking-tight">
              Kërko ofertë
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Dorëzim demonstrues. Kërkesa ruhet vetëm në këtë shfletues. Nuk dërgohet email.
            </p>
            <div className="mt-5 grid gap-3">
              <Field label="Emri i plotë" error={form.formState.errors.fullName?.message}>
                <input className="field" {...form.register('fullName')} autoComplete="name" />
              </Field>
              <Field label="Kompania" optional error={form.formState.errors.company?.message}>
                <input className="field" {...form.register('company')} autoComplete="organization" />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Email" error={form.formState.errors.email?.message}>
                  <input className="field" type="email" {...form.register('email')} autoComplete="email" />
                </Field>
                <Field label="Telefoni" error={form.formState.errors.phone?.message}>
                  <input className="field" type="tel" {...form.register('phone')} autoComplete="tel" />
                </Field>
              </div>
              <Field label="Vendi i montimit" error={form.formState.errors.location?.message}>
                <input className="field" {...form.register('location')} autoComplete="address-level2" />
              </Field>
              <Field label="Shënime" optional error={form.formState.errors.notes?.message}>
                <textarea className="field min-h-24 resize-y" {...form.register('notes')} />
              </Field>
            </div>
            {submitError && <p className="mt-3 text-sm text-copper">{submitError}</p>}
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button type="button" onClick={closeQuote} className="rounded-lg px-4 py-2 text-sm">
                Anulo
              </button>
              <button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {form.formState.isSubmitting ? 'Po ruhet…' : 'Dërgo kërkesën'}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  )
}

function Confirmation({
  receipt,
  onClose,
  onDownload,
}: {
  receipt: QuoteReceipt
  onClose: () => void
  onDownload: () => void
}) {
  const model = getModel(receipt.configuration.modelId) ?? pergolaCatalog[0]
  const { width, depth, height } = receipt.configuration.dimensions
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Kërkesa u ruajt</p>
      <h2 id="quote-title" className="mt-1 text-2xl font-semibold tracking-tight">
        {receipt.reference}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Nuk u dërgua asnjë email. Lidhni shërbimin e ofertave me backend-in kur të jeni gati. Kjo kopje
        qëndron në shfletues.
      </p>
      <dl className="mt-4 space-y-1.5 text-sm">
        <SummaryRow label="Emri" value={receipt.contact.fullName} />
        {receipt.contact.company && <SummaryRow label="Kompania" value={receipt.contact.company} />}
        <SummaryRow label="Email" value={receipt.contact.email} />
        <SummaryRow label="Telefoni" value={receipt.contact.phone} />
        <SummaryRow label="Vendi" value={receipt.contact.location} />
        <SummaryRow label="Modeli" value={model.name} />
        <SummaryRow label="Madhësia" value={`${formatMeters(width)} × ${formatMeters(depth)} × ${formatMeters(height)}`} />
        <SummaryRow label="Montimi" value={installationLabels[receipt.configuration.installationType]} />
        <SummaryRow label="Çatia" value={roofTypeLabels[receipt.configuration.roofType]} />
      </dl>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onDownload} className="rounded-lg border border-line px-4 py-2 text-sm">
          Shkarko JSON
        </button>
        <button type="button" onClick={onClose} className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">
          Mbyll
        </button>
      </div>
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  )
}

function Field({
  label,
  optional,
  error,
  children,
}: {
  label: string
  optional?: boolean
  error?: string
  children: ReactNode
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 flex items-baseline justify-between">
        <span className="font-medium">{label}</span>
        {optional && <span className="text-xs text-muted">Opsionale</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs text-copper">{error}</span>}
    </label>
  )
}
