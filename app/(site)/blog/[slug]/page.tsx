import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound, permanentRedirect } from 'next/navigation'
import { cache } from 'react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import CategoryArt from '@/components/blog/CategoryArt'
import ClosingCta from '@/components/blog/ClosingCta'
import Newsletter from '@/components/blog/Newsletter'
import PostCard from '@/components/blog/PostCard'
import PreviewBar from '@/components/blog/PreviewBar'
import ShareLinks from '@/components/blog/ShareLinks'
import { formatDate } from '@/cms/format'
import { ArticleBody } from '@/cms/lexical'
import { getCmsUser } from '@/cms/preview'
import { findPostByPreviousSlug, getPostBySlug, getPreviewPost, getRelatedPosts } from '@/cms/queries'
import type { Category, Media, Post, Tag } from '@/payload-types'
import Runtime from './runtime'
// The blog list's styles (cards, cover art, newsletter, closing call to action), then the article's own.
import '../page.css'
import './page.css'
// Shared styles load after the page's own, as on the static site, so they win ties.
import '@/app/globals.css'

type Params = Promise<{ slug: string }>

// Matches metadataBase in components/RootDocument.tsx: share links and JSON-LD use the public address.
const SITE_URL = 'https://pronalytics.ng'

// One read per request, shared by generateMetadata and the page. Drafts are shown only while draft mode is on AND
// the request still carries a valid CMS session: the draft-mode cookie alone (leaked, forwarded, or outliving a
// logout) gets the public page.
const loadPost = cache(async (slug: string): Promise<{ post: Post | null; preview: boolean }> => {
  const { isEnabled } = await draftMode()
  const user = isEnabled ? await getCmsUser() : null
  if (user) return { post: await getPreviewPost(slug, user), preview: true }
  return { post: await getPostBySlug(slug), preview: false }
})

// A deleted upload comes back as a bare id (or null), not a document.
const asMedia = (value: unknown): Media | null => (value && typeof value === 'object' ? (value as Media) : null)
const asCategory = (value: unknown): Category | null =>
  value && typeof value === 'object' ? (value as Category) : null

const absolute = (url: string) => new URL(url, SITE_URL).toString()

// The share image: the SEO image, else the cover, at the `og` size when it was made.
function shareImage(post: Post) {
  const media = asMedia(post.seo?.ogImage) ?? asMedia(post.coverImage)
  if (!media) return null
  const og = media.sizes?.og
  if (og?.url) return { url: absolute(og.url), width: og.width ?? undefined, height: og.height ?? undefined }
  return media.url
    ? { url: absolute(media.url), width: media.width ?? undefined, height: media.height ?? undefined }
    : null
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const { post, preview } = await loadPost(slug)
  // The page itself redirects or 404s; this is the 404's metadata (matching app/(site)/not-found.tsx).
  if (!post) return { title: { absolute: 'Page not found | Pronalytics' }, robots: { index: false, follow: true } }

  const title = post.seo?.metaTitle || `${post.title} | Pronalytics`
  const description = post.seo?.metaDescription || post.excerpt
  const canonical = `/blog/${post.slug}`
  const image = shareImage(post)
  const category = asCategory(post.category)

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    ...(preview ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      siteName: 'Pronalytics',
      type: 'article',
      title: post.seo?.metaTitle || post.title,
      description,
      url: canonical,
      ...(post.publishedAt ? { publishedTime: post.publishedAt } : {}),
      modifiedTime: post.updatedAt,
      ...(category ? { section: category.name } : {}),
      ...(image ? { images: [image] } : {}),
    },
  }
}

// JSON inside <script> ends at the first `</script>`, whatever the JSON says, so every `<` is escaped (`<`
// is still `<` to a JSON parser).
function jsonLd(post: Post, url: string, description: string) {
  const image = shareImage(post)
  const pronalytics = { '@type': 'Organization', name: 'Pronalytics', url: SITE_URL }
  const data = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    description,
    ...(image ? { image: [image.url] } : {}),
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    dateModified: post.updatedAt,
    author: pronalytics,
    publisher: { ...pronalytics, logo: { '@type': 'ImageObject', url: `${SITE_URL}/assets/pronalytics-mark.svg` } },
    mainEntityOfPage: url,
  }
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { slug } = await params
  const { post, preview } = await loadPost(slug)

  if (!post) {
    const current = await findPostByPreviousSlug(slug)
    // Only to a different slug, so a slug that is both current and old can never loop.
    if (current && current !== slug) permanentRedirect(`/blog/${current}`)
    notFound()
  }

  const category = asCategory(post.category)
  const tags = (post.tags ?? []).filter((t): t is Tag => typeof t === 'object' && t !== null)
  const cover = asMedia(post.coverImage)
  const hero = cover?.sizes?.hero?.url ? cover.sizes.hero : null
  const coverSrc = hero?.url || cover?.url
  const url = `${SITE_URL}/blog/${post.slug}`
  const related = await getRelatedPosts(post)

  return (
    <>
      <main>
        <article className="article">
          <header className="wrap art-head">
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href="/blog">Blog</a>
              {category && (
                <>
                  <span aria-hidden="true">&rsaquo;</span>
                  <a href={`/blog?category=${encodeURIComponent(category.slug)}`}>{category.name}</a>
                </>
              )}
            </nav>
            {category && <span className="tag">{category.name}</span>}
            <h1>{post.title}</h1>
            {post.excerpt && <p className="standfirst">{post.excerpt}</p>}
            <div className="meta">
              {post.publishedAt && (
                <>
                  <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                  <i></i>
                </>
              )}
              <span>{post.readingTime ?? 1} min read</span>
              <i></i>
              <span>By Pronalytics</span>
            </div>
          </header>

          <div className="wrap art-cover">
            {cover && coverSrc ? (
              <img
                src={coverSrc}
                alt={cover.alt ?? ''}
                width={(hero ? hero.width : cover.width) ?? undefined}
                height={(hero ? hero.height : cover.height) ?? undefined}
                fetchPriority="high"
              />
            ) : (
              <CategoryArt theme={category?.theme ?? 'stone'} icon={category?.icon ?? 'document'} />
            )}
          </div>

          <div className="wrap">
            <div className="art-col">
              <ArticleBody data={post.body as unknown as SerializedEditorState} />
              <footer className="art-foot">
                {tags.length > 0 && (
                  <ul className="art-tags" aria-label="Tags">
                    {tags.map((t) => (
                      <li key={t.id}>
                        <a href={`/blog?tag=${encodeURIComponent(t.slug)}`}>{t.name}</a>
                      </li>
                    ))}
                  </ul>
                )}
                <ShareLinks url={url} title={post.title} />
              </footer>
            </div>
          </div>
        </article>

        {related.length > 0 && (
          <section className="wrap related" aria-labelledby="related-h">
            <h2 className="h2" id="related-h">
              Related articles
            </h2>
            <div className="grid">
              {related.map((r, i) => (
                <PostCard key={r.id} post={r} index={i} />
              ))}
            </div>
          </section>
        )}

        <Newsletter />
        <ClosingCta />
      </main>
      {preview && <PreviewBar slug={post.slug} />}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(post, url, post.seo?.metaDescription || post.excerpt) }}
      />
      <Runtime />
    </>
  )
}
