import { describe, expect, it } from 'vitest'
import { initialMapCamera, selectionCameraPadding } from './mapCamera'

describe('map camera presentation', () => {
  it('opens a data-rich Tel Aviv view with the shared desktop and compact zooms', () => {
    expect(initialMapCamera(1440)).toEqual({ center: [34.81, 32.08], zoom: 10.6 })
    expect(initialMapCamera(1000).zoom).toBe(10.6)
    expect(initialMapCamera(999).zoom).toBe(9.5)
    expect(initialMapCamera(320).zoom).toBe(9.5)
  })

  it('centers desktop selections in the map without compensating for a floating rail', () => {
    const padding = selectionCameraPadding(1000, 700, 450)
    expect(padding.left).toBe(padding.right)
    expect(padding.bottom).toBe(48)
  })

  it('reserves the visible result sheet on compact screens', () => {
    const padding = selectionCameraPadding(390, 700, 380)
    expect(padding.bottom).toBeGreaterThan(380)
    expect(700 - padding.top - padding.bottom).toBeGreaterThan(100)
  })

  it('limits result-sheet padding to leave room on short phone viewports', () => {
    const padding = selectionCameraPadding(320, 240, 420)
    expect(240 - padding.top - padding.bottom).toBeGreaterThanOrEqual(100)
    expect(padding.top).toBeGreaterThan(0)
  })
})
