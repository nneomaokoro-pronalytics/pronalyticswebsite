import { formatDate } from '@/cms/format'
import type { PostSummary } from '@/cms/queries'
import CategoryArt from './CategoryArt'

const go = (
  <span className="go" aria-hidden="true">
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  </span>
)

export default function PostCard({ post, index }: { post: PostSummary; index: number }) {
  const { category, cover } = post
  const tag = <span className="tag">{category.name}</span>
  return (
    <a className="card enter" href={`/blog/${post.slug}`} style={{ animationDelay: `${index * 45}ms` }}>
      {cover ? (
        <div className="cover photo">
          <img
            src={cover.url}
            alt=""
            width={cover.width || undefined}
            height={cover.height || undefined}
            loading="lazy"
          />
          {tag}
          {go}
        </div>
      ) : (
        <CategoryArt theme={category.theme} icon={category.icon}>
          {tag}
          {go}
        </CategoryArt>
      )}
      <h3>
        <span>{post.title}</span>
      </h3>
      <p className="ex">{post.excerpt}</p>
      <div className="meta">
        {post.publishedAt && <span>{formatDate(post.publishedAt)}</span>}
        <i></i>
        <span>{post.readingTime} min read</span>
      </div>
    </a>
  )
}
