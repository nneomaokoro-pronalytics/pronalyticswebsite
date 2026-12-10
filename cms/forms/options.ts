export const INQUIRY_TYPES = [
  'Compliance readiness',
  'E-invoicing',
  'Tax compliance',
  'AML and KYC',
  'Audit support',
  'Training',
  'Technical partnership',
  'Something else',
] as const

export const TURNOVERS = ['Above ₦5 billion', '₦1 billion to ₦5 billion', 'Below ₦1 billion', 'Not sure'] as const

export const FORM_NAMES = ['contact', 'e-invoicing', 'newsletter'] as const

export type InquiryType = (typeof INQUIRY_TYPES)[number]
export type Turnover = (typeof TURNOVERS)[number]
export type FormName = (typeof FORM_NAMES)[number]

export const isFormName = (s: string): s is FormName => (FORM_NAMES as readonly string[]).includes(s)
