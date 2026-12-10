// The global that Cloudflare Turnstile's script (turnstile/v0/api.js) adds, as far as components/forms uses it.
interface Window {
  turnstile?: {
    render(
      container: string | HTMLElement,
      options: { sitekey: string; appearance?: 'always' | 'execute' | 'interaction-only' },
    ): string | null | undefined
    reset(widgetId?: string): void
    remove(widgetId?: string): void
  }
}
