import { Fragment, type ComponentProps } from 'react'

type Props = Omit<ComponentProps<'h1'>, 'children'> & {
  text: string
  /** Transition delay of the first word, in seconds; each later word waits 0.06s more. */
  delay?: number
}

/**
 * Hero headline split into masked words. Rendered on the server so the words start hidden
 * (the page CSS translates `.w > span` down) and slide up when the page script adds `.loaded` to <html>.
 * Splitting it in the browser instead made the plain text flash before the animation.
 */
export function SplitHeading({ text, delay = 0.1, ...rest }: Props) {
  const words = text.trim().split(/\s+/)
  return (
    <h1 {...rest}>
      {words.map((w, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span className="w">
            <span style={{ transitionDelay: `${+(delay + i * 0.06).toFixed(2)}s` }}>{w}</span>
          </span>
        </Fragment>
      ))}
    </h1>
  )
}
