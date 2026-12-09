// Line-icon path data for category cover art, moved from `ART` in the blog page script.
export type IconKey =
  | 'document'
  | 'percent'
  | 'shield'
  | 'card'
  | 'magnifier'
  | 'integration'
  | 'globe'
  | 'industry'
  | 'megaphone'
  | 'pen'

export type Theme = 'navy' | 'sky' | 'gold' | 'stone'

export const ICONS: Record<IconKey, string> = {
  document:
    'M7 2.5h7l5 5v14H7z M14 2.5v5h5 M10 12h6 M10 15.5h6 M10 19h3',
  percent:
    'M19 5 5 19 M7.5 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M16.5 18.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  shield:
    'M12 2.5 4.5 5.5v6c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10v-6z M8.5 12l2.5 2.5 4.5-4.5',
  card:
    'M3 6.5h18v12H3z M3 10.5h18 M7 14.5h4 M15 14.5h2',
  magnifier:
    'M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-5.5-5.5 M7.5 10.5l2 2 4-4',
  integration:
    'M4 4h5v5H4z M15 4h5v5h-5z M15 15h5v5h-5z M9 6.5h6 M17.5 9v6 M6.5 9v8.5h8.5',
  globe:
    'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9 M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9',
  industry:
    'M3 21V9l6-4v16 M9 21V11l12 4v6 M1.5 21h21 M13 17h1 M17 17h1',
  megaphone:
    'M3 10v4l12 5V5z M15 8.5a3.5 3.5 0 0 1 0 7 M6 15l1.2 5h3l-1-4.2',
  pen:
    'M4 20h4L19.5 8.5l-4-4L4 16z M13.5 6.5l4 4',
}
