const formatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Africa/Lagos',
})

/** A date as shown publicly, in Lagos time: `28 Nov 2026`. */
export function formatDate(iso: string): string {
  return formatter.format(new Date(iso))
}
