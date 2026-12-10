import { describe, expect, test } from 'vitest'

import { TURNOVERS } from '@/cms/forms/options'
import { fieldsFromFormData, validateForm } from '@/cms/forms/validate'

const errorsOf = (r: ReturnType<typeof validateForm>) => (r.ok ? undefined : r.errors)

describe('validateForm', () => {
  test('contact requires first_name, last_name, email and inquiry_type', () => {
    const r = validateForm('contact', {})
    expect(r.ok).toBe(false)
    expect(Object.keys(errorsOf(r) ?? {}).sort()).toEqual(['email', 'first_name', 'inquiry_type', 'last_name'])
  })

  test('contact joins the names and maps every field', () => {
    const r = validateForm('contact', {
      first_name: ' Ada ',
      last_name: 'Obi',
      email: 'ada@example.com',
      phone: '0803',
      company: 'Acme',
      inquiry_type: 'E-invoicing',
      subject: 'Hi',
      message: 'Help',
      source_path: '/contact',
      utm_source: 'li',
      utm_medium: 'cpc',
      utm_campaign: 'nrs',
    })
    expect(r.ok && r.kind).toBe('submission')
    expect(r.ok && r.data).toEqual({
      form: 'contact',
      name: 'Ada Obi',
      email: 'ada@example.com',
      phone: '0803',
      company: 'Acme',
      inquiryType: 'E-invoicing',
      subject: 'Hi',
      message: 'Help',
      sourcePath: '/contact',
      utm: { source: 'li', medium: 'cpc', campaign: 'nrs' },
    })
  })

  test('an inquiry type outside INQUIRY_TYPES is an error', () => {
    const r = validateForm('contact', { first_name: 'A', last_name: 'B', email: 'a@b.co', inquiry_type: 'Bribes' })
    expect(errorsOf(r)?.inquiry_type).toBeDefined()
  })

  test('e-invoicing requires name and email; turnover is optional', () => {
    const r = validateForm('e-invoicing', { name: 'Ada', email: 'ada@example.com', turnover: '' })
    expect(r.ok).toBe(true)
    if (r.ok && r.kind === 'submission') {
      expect(r.data.turnover).toBeUndefined()
      expect(r.data.form).toBe('e-invoicing')
    }
  })

  test('e-invoicing accepts every TURNOVERS value and rejects others', () => {
    for (const turnover of TURNOVERS) {
      expect(validateForm('e-invoicing', { name: 'Ada', email: 'ada@example.com', turnover }).ok).toBe(true)
    }
    const r = validateForm('e-invoicing', { name: 'Ada', email: 'ada@example.com', turnover: 'Above ₦50 billion' })
    expect(errorsOf(r)?.turnover).toBeDefined()
  })

  test('newsletter lowercases and trims the email', () => {
    const r = validateForm('newsletter', { email: '  Foo@Example.COM ' })
    expect(r.ok && r.kind).toBe('subscriber')
    expect(r.ok && r.data.email).toBe('foo@example.com')
  })

  test('email format is checked', () => {
    for (const email of ['not-an-email', 'a@b']) {
      expect(errorsOf(validateForm('newsletter', { email }))?.email).toBeDefined()
    }
  })

  test("email format matches Payload's email field, so nothing that passes here fails at save", () => {
    for (const email of ['a..b@x.com', 'a@x.c', 'a.@x.com', 'josé@x.com', 'a@x_y.com', 'a@-x.com', '"a"@x.com']) {
      expect(errorsOf(validateForm('newsletter', { email }))?.email, email).toBeDefined()
    }
    for (const email of ['user.name+alias@example.co.uk', 'user-name@ex--ample.org', 'A@Sub.Example.COM']) {
      expect(validateForm('newsletter', { email }).ok, email).toBe(true)
    }
  })

  test('lengths are capped', () => {
    const base = { name: 'Ada', email: 'ada@example.com' }
    expect(errorsOf(validateForm('e-invoicing', { ...base, name: 'a'.repeat(201) }))?.name).toBeDefined()
    const contact = { first_name: 'A', last_name: 'B', email: 'a@b.co', inquiry_type: 'Training' }
    expect(errorsOf(validateForm('contact', { ...contact, message: 'a'.repeat(5001) }))?.message).toBeDefined()
    expect(validateForm('contact', { ...contact, message: 'a'.repeat(5000) }).ok).toBe(true)
  })

  test("each form reads only its own fields; another form's are ignored", () => {
    const lead = validateForm('e-invoicing', {
      name: 'Ada',
      email: 'ada@example.com',
      company: 'Acme',
      subject: 'Hi',
      message: 'a'.repeat(6000),
      inquiry_type: 'Bribes',
    })
    expect(lead.ok).toBe(true)
    if (lead.ok) {
      expect(lead.data).not.toHaveProperty('company')
      expect(lead.data).not.toHaveProperty('subject')
      expect(lead.data).not.toHaveProperty('message')
      expect(lead.data).not.toHaveProperty('inquiryType')
    }

    const contact = validateForm('contact', {
      first_name: 'A',
      last_name: 'B',
      email: 'a@b.co',
      inquiry_type: 'Training',
      turnover: 'Not sure',
      name: 'x'.repeat(300),
    })
    expect(contact.ok).toBe(true)
    if (contact.ok) {
      expect(contact.data).not.toHaveProperty('turnover')
      expect(contact.ok && contact.data).toMatchObject({ name: 'A B' })
    }
  })

  test('a File value is an error', () => {
    const r = validateForm('newsletter', { email: new File(['x'], 'x.txt') })
    expect(errorsOf(r)?.email).toBeDefined()
  })

  test('empty optional fields are left out', () => {
    const r = validateForm('contact', {
      first_name: 'A',
      last_name: 'B',
      email: 'a@b.co',
      inquiry_type: 'Training',
      phone: '',
    })
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.data).not.toHaveProperty('phone')
      expect(r.data).not.toHaveProperty('utm')
    }
  })
})

describe('fieldsFromFormData', () => {
  test('keeps the first value of a repeated key', () => {
    const fd = new FormData()
    fd.append('email', 'first@example.com')
    fd.append('email', 'second@example.com')
    expect(fieldsFromFormData(fd).email).toBe('first@example.com')
  })
})
