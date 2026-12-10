import { s3Storage } from '@payloadcms/storage-s3'
import type { Plugin } from 'payload'

// Media goes to Cloudflare R2 when all five R2_* variables are set; otherwise it stays in ./media.
export function storagePlugins(): Plugin[] {
  const { R2_BUCKET, R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_PUBLIC_URL } = process.env
  if (!R2_BUCKET || !R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_PUBLIC_URL) return []

  return [
    s3Storage({
      collections: {
        media: {
          generateFileURL: ({ filename, prefix }) => r2FileURL(R2_PUBLIC_URL, filename, prefix),
        },
      },
      bucket: R2_BUCKET,
      config: {
        endpoint: R2_ENDPOINT,
        region: 'auto',
        credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
      },
    }),
  ]
}

/**
 * The public URL of an object in R2: the base without trailing slashes, then the prefix and filename with each path
 * segment encoded, so a filename with a space, `#` or `?` still makes a working URL.
 */
export function r2FileURL(base: string, filename: string, prefix?: string): string {
  const key = [prefix, filename].filter(Boolean).join('/').split('/').filter(Boolean).map(encodeURIComponent).join('/')
  return `${base.replace(/\/+$/, '')}/${key}`
}
