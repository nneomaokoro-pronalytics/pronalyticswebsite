import { ICONS, type IconKey, type Theme } from '@/cms/icons'

// The line-icon cover used when a post has no cover image. Children (the tag, the arrow) sit inside the cover.
export default function CategoryArt({
  theme,
  icon,
  className,
  children,
}: {
  theme: Theme
  icon: IconKey
  className?: string
  children?: React.ReactNode
}) {
  return (
    <div className={`cover c-${theme}${className ? ` ${className}` : ''}`}>
      <span className="glow"></span>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={ICONS[icon]} />
      </svg>
      {children}
    </div>
  )
}
