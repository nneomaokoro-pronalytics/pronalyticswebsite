import { pageRange } from '@/cms/search'

const arrowProps = {
  viewBox: '0 0 24 24',
  width: 16,
  height: 16,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

// `params` are the active filters (category, tag, q); links add `page`.
export default function Pager({
  page,
  totalPages,
  totalDocs,
  params,
}: {
  page: number
  totalPages: number
  totalDocs: number
  params: Record<string, string | undefined>
}) {
  if (totalPages <= 1) return null
  const href = (p: number) => {
    const qs = new URLSearchParams()
    for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v)
    if (p > 1) qs.set('page', String(p))
    const s = qs.toString()
    return s ? `/blog?${s}#articles` : '/blog#articles'
  }
  return (
    <nav className="pager" aria-label="Pagination" id="pager">
      <p className="count">
        Page <b>{page}</b> of <b>{totalPages}</b> &middot; <b>{totalDocs}</b> {totalDocs === 1 ? 'article' : 'articles'}
      </p>
      <div className="pages">
        {page > 1 ? (
          <a className="arrow" href={href(page - 1)} aria-label="Previous page">
            <svg {...arrowProps}>
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </a>
        ) : (
          <span className="arrow" aria-disabled="true" aria-label="Previous page">
            <svg {...arrowProps}>
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </span>
        )}
        {pageRange(page, totalPages).map((p, i) =>
          p === '…' ? (
            <span key={`gap${i}`}>&hellip;</span>
          ) : (
            <a key={p} href={href(p)} aria-current={p === page ? 'page' : undefined}>
              {p}
            </a>
          ),
        )}
        {page < totalPages ? (
          <a className="arrow" href={href(page + 1)} aria-label="Next page">
            <svg {...arrowProps}>
              <path d="M9 6l6 6-6 6" />
            </svg>
          </a>
        ) : (
          <span className="arrow" aria-disabled="true" aria-label="Next page">
            <svg {...arrowProps}>
              <path d="M9 6l6 6-6 6" />
            </svg>
          </span>
        )}
      </div>
    </nav>
  )
}
