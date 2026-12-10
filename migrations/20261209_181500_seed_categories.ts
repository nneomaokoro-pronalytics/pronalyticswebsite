import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { CATEGORY_SEED } from '../cms/seed/categories'

// Seeds the 10 blog categories. `req` carries the migration transaction.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const data of CATEGORY_SEED) {
    await payload.create({
      collection: 'categories',
      data,
      overrideAccess: true,
      req,
      context: { disableRevalidate: true },
    })
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({
    collection: 'categories',
    where: { slug: { in: CATEGORY_SEED.map((c) => c.slug) } },
    overrideAccess: true,
    req,
    context: { disableRevalidate: true },
  })
}
