// Shown on an article in draft mode. A plain link, not <Link>: a prefetch of the exit route would end preview.
export default function PreviewBar({ slug }: { slug: string }) {
  return (
    <div className="preview-bar" role="status">
      <span>
        <b>Preview:</b> not published
      </span>
      <a href={`/api/preview/exit?slug=${encodeURIComponent(slug)}`}>Exit preview</a>
    </div>
  )
}
