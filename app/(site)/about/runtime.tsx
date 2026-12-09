'use client'

import { useEffect } from 'react'
import { boot } from '@/components/boot'
import run from './page-script'

// Starts this page's scripts once it is in the browser, then the shared header script.
export default function Runtime() {
  useEffect(
    () => boot(run, ['/assets/vendor/topojson-client.min.js', '/assets/vendor/countries-110m.js', '/assets/planet.js']),
    [],
  )
  return null
}
