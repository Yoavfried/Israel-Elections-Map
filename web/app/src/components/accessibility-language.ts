import type { Language } from '../domain/schemas'

/** Use the widget's own language control so its instance and active tools survive. */
export function synchronizeAccessibilityLanguage(shadowRoot: ShadowRoot | null | undefined, language: Language): boolean {
  const select = shadowRoot?.querySelector<HTMLSelectElement>('.anid-lang-select')
  if (!select || select.value === language) return false
  select.value = language
  select.dispatchEvent(new Event('change', { bubbles: true }))
  return true
}
