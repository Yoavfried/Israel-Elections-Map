import type { LayerSpecification, StyleSpecification, SymbolLayerSpecification } from 'maplibre-gl'
import type { BasemapMode } from '../domain/schemas'

export const VECTOR_BASEMAP_STYLE_URL =
  import.meta.env.VITE_VECTOR_BASEMAP_STYLE_URL?.trim() ||
  'https://tiles.openfreemap.org/styles/dark'

export const MAP_CONTEXT_ATTRIBUTION =
  '<a href="https://www.openstreetmap.org/copyright">' +
  '&copy; OpenStreetMap contributors</a>'

const neutralStyle: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    {
      id: 'neutral-background',
      type: 'background',
      paint: { 'background-color': '#101010' },
    },
  ],
}

/** Match Walking Distance's neutral map context, before election layers exist. */
export function neutralBasemap(style: StyleSpecification): StyleSpecification {
  return {
    ...style,
    layers: style.layers.map((layer) => {
      const paint: Record<string, unknown> = { ...layer.paint }
      const category = ('source-layer' in layer && layer['source-layer']) || layer.id
      const water = /water/.test(category)
      const building = /building/.test(category)
      const transportation = /transportation|road|bridge/.test(category)
      for (const property of Object.keys(paint)) {
        if (!property.endsWith('-color')) continue
        if (property === 'background-color') paint[property] = '#101010'
        else if (property.startsWith('fill')) paint[property] = water ? '#090909' : building ? '#2d2d2d' : '#1d1d1d'
        else if (property === 'line-color') paint[property] = water ? '#161616' : transportation ? '#484848' : '#414141'
        else if (property === 'circle-color') paint[property] = '#777777'
        else paint[property] = '#bdbdbd'
      }
      if (layer.type === 'symbol' && layer.layout?.['text-field']) {
        Object.assign(paint, {
          'text-color': category === 'transportation_name' ? '#bdbdbd' : '#e0e0e0',
          'text-halo-color': '#101010',
          'text-halo-width': category === 'transportation_name' ? 1.35 : 1.6,
          'text-halo-blur': 0.45,
        })
      }
      return { ...layer, paint } as typeof layer
    }),
  }
}

export function basemapStyle(mode: BasemapMode): StyleSpecification | string {
  if (mode === 'vector') {
    return VECTOR_BASEMAP_STYLE_URL
  }
  return neutralStyle
}

export function isBasemapTextLayer(layer: LayerSpecification): layer is SymbolLayerSpecification {
  // OpenFreeMap style families name place labels differently. Match their
  // source and text layout instead of relying on a particular set of IDs.
  return layer.type === 'symbol' && layer.source === 'openmaptiles' && Boolean(layer.layout?.['text-field'])
}
