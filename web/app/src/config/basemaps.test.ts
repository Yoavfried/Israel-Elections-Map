import type { StyleSpecification } from 'maplibre-gl'
import { describe, expect, it } from 'vitest'
import {
  basemapStyle,
  isBasemapTextLayer,
  neutralBasemap,
  VECTOR_BASEMAP_STYLE_URL,
} from './basemaps'

describe('basemap configuration', () => {
  it('keeps the vector style URL replaceable', () => {
    expect(basemapStyle('vector')).toBe(VECTOR_BASEMAP_STYLE_URL)
  })

  it('keeps neutral mode network-independent', () => {
    const style = basemapStyle('neutral') as StyleSpecification

    expect(style.sources).toEqual({})
    expect(style.layers).toHaveLength(1)
    expect(style.layers[0]).toMatchObject({
      type: 'background',
      paint: { 'background-color': '#101010' },
    })
  })

  it('matches Walking Distance map colors while preserving sources and non-color paints', () => {
    const style: StyleSpecification = {
      version: 8,
      glyphs: 'https://example.org/fonts/{fontstack}/{range}.pbf',
      sources: { context: { type: 'vector', url: 'https://example.org/tiles.json' } },
      layers: [
        { id: 'background', type: 'background', paint: { 'background-color': '#fff' } },
        { id: 'water', type: 'fill', source: 'context', 'source-layer': 'water', paint: { 'fill-color': '#aabbcc', 'fill-opacity': 0.7 } },
        { id: 'land', type: 'fill', source: 'context', 'source-layer': 'landcover', paint: { 'fill-color': ['case', ['has', 'park'], '#00ff00', '#fff'] } },
        { id: 'buildings', type: 'fill', source: 'context', 'source-layer': 'building', paint: { 'fill-color': '#ccaa66' } },
        { id: 'roads', type: 'line', source: 'context', 'source-layer': 'transportation', paint: { 'line-color': '#ffcc00', 'line-width': 2 } },
        { id: 'river', type: 'line', source: 'context', 'source-layer': 'waterway', paint: { 'line-color': '#aabbcc' } },
        { id: 'boundary', type: 'line', source: 'context', 'source-layer': 'boundary', paint: { 'line-color': '#ccaabb' } },
        { id: 'points', type: 'circle', source: 'context', paint: { 'circle-color': '#ff0000', 'circle-radius': 3 } },
      ],
    }
    const original = structuredClone(style)
    const result = neutralBasemap(style)

    expect(result.sources).toEqual(style.sources)
    expect(result.glyphs).toBe(style.glyphs)
    expect(result.layers.map((layer) => layer.paint)).toEqual([
      { 'background-color': '#101010' },
      { 'fill-color': '#090909', 'fill-opacity': 0.7 },
      { 'fill-color': '#1d1d1d' },
      { 'fill-color': '#2d2d2d' },
      { 'line-color': '#484848', 'line-width': 2 },
      { 'line-color': '#161616' },
      { 'line-color': '#414141' },
      { 'circle-color': '#777777', 'circle-radius': 3 },
    ])
    expect(style).toEqual(original)
  })

  it('gives road and place labels the same readable halos as Walking Distance', () => {
    const result = neutralBasemap({
      version: 8,
      sources: { context: { type: 'vector', url: 'https://example.org/tiles.json' } },
      layers: [
        { id: 'road-labels', type: 'symbol', source: 'context', 'source-layer': 'transportation_name', layout: { 'text-field': ['get', 'name'] } },
        { id: 'place-labels', type: 'symbol', source: 'context', 'source-layer': 'place', layout: { 'text-field': ['get', 'name'] }, paint: { 'text-color': '#111111' } },
      ],
    })

    expect(result.layers[0].paint).toMatchObject({
      'text-color': '#bdbdbd', 'text-halo-color': '#101010', 'text-halo-width': 1.35, 'text-halo-blur': 0.45,
    })
    expect(result.layers[1].paint).toMatchObject({
      'text-color': '#e0e0e0', 'text-halo-color': '#101010', 'text-halo-width': 1.6, 'text-halo-blur': 0.45,
    })
  })

  it('includes dark-style place IDs in localization and footprint filtering without touching result layers', () => {
    expect(isBasemapTextLayer({ id: 'place_country_major', type: 'symbol', source: 'openmaptiles', 'source-layer': 'place', layout: { 'text-field': ['get', 'name'] } })).toBe(true)
    expect(isBasemapTextLayer({ id: 'water_name', type: 'symbol', source: 'openmaptiles', layout: { 'text-field': ['get', 'name'] } })).toBe(true)
    expect(isBasemapTextLayer({ id: 'road_oneway', type: 'symbol', source: 'openmaptiles', layout: { 'icon-image': 'oneway' } })).toBe(false)
    expect(isBasemapTextLayer({ id: 'election-labels', type: 'symbol', source: 'election-geographies', layout: { 'text-field': ['get', 'name'] } })).toBe(false)
  })
})
