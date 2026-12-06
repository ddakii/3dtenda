import type { QuoteReceipt, QuoteRequestInput } from '../types/pergola'

const QUOTE_KEY = 'alta-frame.quotes.v1'

export interface QuoteService {
  /**
   * Demo adapter. Replace this method with a CRM or email API call.
   * The demo stores the request in localStorage and does not send email.
   */
  submit(input: QuoteRequestInput): Promise<QuoteReceipt>
}

function createReference(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let suffix = ''
  for (let index = 0; index < 4; index += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return `AF-${year}${month}${day}-${suffix}`
}

function readQuotes(): QuoteReceipt[] {
  try {
    const raw = window.localStorage.getItem(QUOTE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as QuoteReceipt[]) : []
  } catch {
    return []
  }
}

export const quoteService: QuoteService = {
  async submit(input) {
    const receipt: QuoteReceipt = {
      reference: createReference(),
      submittedAt: new Date().toISOString(),
      delivery: 'demo-local',
      contact: input.contact,
      configuration: structuredClone(input.configuration),
    }

    try {
      const existing = readQuotes()
      existing.push(receipt)
      window.localStorage.setItem(QUOTE_KEY, JSON.stringify(existing))
    } catch {
      throw new Error('The request could not be stored in this browser.')
    }

    return receipt
  },
}
