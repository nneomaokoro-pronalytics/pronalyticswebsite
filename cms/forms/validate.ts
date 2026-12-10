import { INQUIRY_TYPES, TURNOVERS, type FormName, type InquiryType, type Turnover } from './options'

export type SubmissionInput = {
  form: 'contact' | 'e-invoicing'
  name: string
  email: string
  phone?: string
  company?: string
  inquiryType?: InquiryType
  subject?: string
  message?: string
  turnover?: Turnover
  sourcePath?: string
  utm?: { source?: string; medium?: string; campaign?: string }
}

export type SubscriberInput = { email: string; sourcePath?: string }

export type FieldValues = Record<string, FormDataEntryValue>

type Result =
  | { ok: true; kind: 'submission'; data: SubmissionInput }
  | { ok: true; kind: 'subscriber'; data: SubscriberInput }
  | { ok: false; errors: Record<string, string> }

// The same pattern Payload's `email` field validates with (payload 3.95.0, dist/fields/validations.js), so an address
// accepted here never fails at save. Mirrored rather than imported: Payload's validator needs a request to run.
// Re-check it on every Payload upgrade.
const EMAIL =
  /^(?!.*\.\.)[\w!#$%&'*+/=?^`{|}~-](?:[\w!#$%&'*+/=?^`{|}~.-]*[\w!#$%&'*+/=?^`{|}~-])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i

export function fieldsFromFormData(fd: FormData): FieldValues {
  const fields: FieldValues = {}
  for (const [key, value] of fd.entries()) {
    if (!(key in fields)) fields[key] = value
  }
  return fields
}

export function validateForm(form: FormName, fields: FieldValues): Result {
  const errors: Record<string, string> = {}

  // Trimmed string, or undefined when absent or empty; errors on files and over-long values.
  const read = (key: string, max = 200): string | undefined => {
    const raw = fields[key]
    if (raw === undefined) return undefined
    if (typeof raw !== 'string') {
      errors[key] = 'Enter text only.'
      return undefined
    }
    const value = raw.trim()
    if (!value) return undefined
    if (value.length > max) {
      errors[key] = `Keep this under ${max.toLocaleString('en-US')} characters.`
      return undefined
    }
    return value
  }

  const required = (key: string, message: string, max?: number): string | undefined => {
    const value = read(key, max)
    if (value === undefined && !errors[key]) errors[key] = message
    return value
  }

  const oneOf = <T extends string>(key: string, options: readonly T[], isRequired: boolean): T | undefined => {
    const value = isRequired ? required(key, 'Choose an option.') : read(key)
    if (value === undefined) return undefined
    if (!(options as readonly string[]).includes(value)) {
      errors[key] = 'Choose one of the listed options.'
      return undefined
    }
    return value as T
  }

  const email = (): string | undefined => {
    const value = required('email', 'Enter your email address.')
    if (value === undefined) return undefined
    if (!EMAIL.test(value)) {
      errors.email = 'Enter a valid email address.'
      return undefined
    }
    return value.toLowerCase()
  }

  if (form === 'newsletter') {
    const address = email()
    const sourcePath = read('source_path', 500)
    if (Object.keys(errors).length) return { ok: false, errors }
    return { ok: true, kind: 'subscriber', data: { email: address!, ...(sourcePath && { sourcePath }) } }
  }

  // Each form reads only its own fields; a field another form uses is ignored, never saved.
  let name: string | undefined
  let inquiryType: InquiryType | undefined
  let company: string | undefined
  let subject: string | undefined
  let message: string | undefined
  let turnover: Turnover | undefined
  if (form === 'contact') {
    const first = required('first_name', 'Enter your first name.')
    const last = required('last_name', 'Enter your last name.')
    name = first && last ? `${first} ${last}` : undefined
    if (name && name.length > 200) errors.name = 'Keep this under 200 characters.'
    inquiryType = oneOf('inquiry_type', INQUIRY_TYPES, true)
  } else {
    name = required('name', 'Enter your name.')
  }

  const address = email()
  const phone = read('phone')
  if (form === 'contact') {
    company = read('company')
    subject = read('subject')
    message = read('message', 5000)
  } else {
    turnover = oneOf('turnover', TURNOVERS, false)
  }
  const sourcePath = read('source_path', 500)
  const utmSource = read('utm_source')
  const utmMedium = read('utm_medium')
  const utmCampaign = read('utm_campaign')

  if (Object.keys(errors).length) return { ok: false, errors }

  const utm = {
    ...(utmSource && { source: utmSource }),
    ...(utmMedium && { medium: utmMedium }),
    ...(utmCampaign && { campaign: utmCampaign }),
  }

  return {
    ok: true,
    kind: 'submission',
    data: {
      form,
      name: name!,
      email: address!,
      ...(phone && { phone }),
      ...(company && { company }),
      ...(inquiryType && { inquiryType }),
      ...(subject && { subject }),
      ...(message && { message }),
      ...(turnover && { turnover }),
      ...(sourcePath && { sourcePath }),
      ...(Object.keys(utm).length && { utm }),
    },
  }
}
