import { describe, expect, it } from 'vitest'
import { defaultPreferences, loadPreferences, savePreferences } from './preferences'

class MemoryStorage {
  value: string | null = null

  getItem() {
    return this.value
  }

  setItem(_key: string, value: string) {
    this.value = value
  }
}

describe('preferences', () => {
  it('opens clean links in English regardless of the browser locale', () => {
    expect(defaultPreferences('he-IL').language).toBe('en')
    expect(defaultPreferences('en-US').language).toBe('en')
  })

  it('restores map preferences without allowing a stored locale to replace English', () => {
    const storage = new MemoryStorage()
    savePreferences(storage, {
      language: 'he',
      electionId: 'K22',
      geographyMode: 'locality',
      basemapMode: 'neutral',
    })

    expect(loadPreferences(storage, 'en')).toEqual({
      language: 'en',
      electionId: 'K22',
      geographyMode: 'locality',
      basemapMode: 'neutral',
    })
  })

  it('falls back from the removed satellite preference to the vector map', () => {
    const storage = new MemoryStorage()
    storage.value = JSON.stringify({
      language: 'en',
      electionId: 'K25',
      geographyMode: 'statistical-area',
      basemapMode: 'satellite',
    })

    expect(loadPreferences(storage, 'en').basemapMode).toBe('vector')
  })

  it('falls back safely when storage contains invalid JSON', () => {
    const storage = new MemoryStorage()
    storage.value = '{not-json'
    expect(loadPreferences(storage, 'en')).toEqual(defaultPreferences('en'))
  })
})
