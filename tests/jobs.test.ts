import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { describe, expect, test } from 'vitest'

import { jobsConfig } from '@/cms/jobs'

describe('jobsCollectionOverrides', () => {
  test("runs every one of Payload's default beforeChange hooks, in order, before its own", async () => {
    const calls: string[] = []
    const first: CollectionBeforeChangeHook = ({ data }) => {
      calls.push('first')
      return { ...data, first: true }
    }
    const second: CollectionBeforeChangeHook = ({ data }) => {
      calls.push(`second saw first=${String(data.first)}`)
      return { ...data, second: true }
    }
    const defaultJobsCollection = { slug: 'payload-jobs', fields: [], hooks: { beforeChange: [first, second] } }
    const overridden = (await jobsConfig.jobsCollectionOverrides!({
      defaultJobsCollection: defaultJobsCollection as CollectionConfig,
    })) as CollectionConfig
    const hooks = overridden.hooks?.beforeChange ?? []
    expect(hooks).toHaveLength(1)
    // No user: the schedule-user pin leaves the data alone.
    const result = await hooks[0]({ data: { taskSlug: 'x' }, req: { user: null } } as never)
    expect(calls).toEqual(['first', 'second saw first=true'])
    expect(result).toMatchObject({ taskSlug: 'x', first: true, second: true })
  })
})
