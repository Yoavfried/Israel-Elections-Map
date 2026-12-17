import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { MapCredits } from './MapCredits'

describe('shared map credits', () => {
  it('links each provider once in the shared order with fixed English proper names', () => {
    const html = renderToStaticMarkup(<MapCredits />)
    expect(html).toContain('data-map-credits')
    expect(html).toContain('lang="en" dir="ltr"')
    const links = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1])
    expect(links).toEqual([
      'https://openfreemap.org/',
      'https://openmaptiles.org/',
      'https://www.openstreetmap.org/copyright',
    ])
    expect(html).toContain('© OpenMapTiles')
    expect(html).toContain('© OpenStreetMap contributors')
  })
})
