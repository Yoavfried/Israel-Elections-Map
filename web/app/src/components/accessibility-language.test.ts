import { describe, expect, it, vi } from 'vitest'
import { synchronizeAccessibilityLanguage } from './accessibility-language'

function widgetLanguage(value: string) {
  const select = { value, dispatchEvent: vi.fn() }
  const root = { querySelector: vi.fn(() => select) } as unknown as ShadowRoot
  return { root, select }
}

describe('accessibility language synchronization', () => {
  it('uses the existing widget control in both directions without replacing it', () => {
    const { root, select } = widgetLanguage('en')
    expect(synchronizeAccessibilityLanguage(root, 'he')).toBe(true)
    expect(select.value).toBe('he')
    expect(select.dispatchEvent.mock.calls[0][0]).toMatchObject({ type: 'change', bubbles: true })
    expect(synchronizeAccessibilityLanguage(root, 'en')).toBe(true)
    expect(select.value).toBe('en')
    expect(select.dispatchEvent).toHaveBeenCalledTimes(2)
  })

  it('does not rebuild an already localized widget', () => {
    const { root, select } = widgetLanguage('en')
    expect(synchronizeAccessibilityLanguage(root, 'en')).toBe(false)
    expect(select.dispatchEvent).not.toHaveBeenCalled()
  })

  it('is safe while the page-global widget is still loading', () => {
    expect(synchronizeAccessibilityLanguage(null, 'he')).toBe(false)
    expect(synchronizeAccessibilityLanguage(undefined, 'en')).toBe(false)
    const emptyRoot = { querySelector: () => null } as unknown as ShadowRoot
    expect(synchronizeAccessibilityLanguage(emptyRoot, 'en')).toBe(false)
  })
})
