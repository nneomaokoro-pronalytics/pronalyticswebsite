import 'react'

// Lets markup set CSS custom properties inline, e.g. style={{ '--d': '.2s' }}.
declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined
  }
}
