import { useEffect, useRef } from 'react'
import type { OpenNagishConfig } from 'open-nagish'
import type { Language } from '../domain/schemas'
import { synchronizeAccessibilityLanguage } from './accessibility-language'

declare global {
  interface Window {
    OpenNagishConfig?: OpenNagishConfig
  }
}

const themeStyleId = 'election-map-open-nagish-theme'

function applyWidgetTheme(slot: HTMLElement | null) {
  const shadowRoot = document.getElementById('opennagish-widget')?.shadowRoot
  if (!shadowRoot) return

  const style = shadowRoot.getElementById(themeStyleId) ?? document.createElement('style')
  style.id = themeStyleId
  const bounds = slot?.getBoundingClientRect()
  style.textContent = `
    .anid-trigger {
      top: ${bounds?.top ?? 15}px !important;
      right: auto !important;
      bottom: auto !important;
      left: ${bounds?.left ?? 22}px !important;
      width: 42px !important;
      height: 42px !important;
      border: 1px solid #171a17 !important;
      border-radius: 8px !important;
      color: #faf8f1 !important;
      background: #171a17 !important;
      box-shadow: 0 3px 10px rgba(23, 26, 23, 0.16) !important;
    }

    .anid-trigger:hover,
    .anid-trigger:focus-visible {
      background: #1c6457 !important;
      border-color: #1c6457 !important;
    }

    .anid-trigger:focus-visible {
      outline: 3px solid rgba(28, 100, 87, 0.34) !important;
      outline-offset: 3px !important;
    }

    .anid-trigger svg {
      width: 22px !important;
      height: 22px !important;
      fill: currentColor !important;
    }

    .anid-trigger[aria-expanded="true"] {
      color: #faf8f1 !important;
      background: #1c6457 !important;
      border-color: #1c6457 !important;
    }

    @media (max-width: 900px) {
      .anid-panel {
        top: calc(var(--map-header-height, 130px) + 8px) !important;
        right: 12px !important;
        bottom: auto !important;
        left: 12px !important;
        width: auto !important;
        max-width: none !important;
        max-height: calc(100dvh - var(--map-header-height, 130px) - 20px) !important;
        overflow-y: auto !important;
        overscroll-behavior: contain !important;
        padding-bottom: max(12px, env(safe-area-inset-bottom)) !important;
      }
    }

    @media (max-width: 800px) {
      .anid-panel {
        top: calc(var(--map-header-height, 130px) + 8px) !important;
        max-height: calc(100dvh - var(--map-header-height, 130px) - 20px) !important;
      }
    }
  `

  if (!style.parentElement) shadowRoot.appendChild(style)
}

interface AccessibilityWidgetProps {
  language: Language
}

export function AccessibilityWidget({ language }: AccessibilityWidgetProps) {
  const slotRef = useRef<HTMLDivElement>(null)
  const languageRef = useRef(language)

  useEffect(() => {
    languageRef.current = language
    window.OpenNagishConfig = { ...window.OpenNagishConfig, lang: language }
    synchronizeAccessibilityLanguage(document.getElementById('opennagish-widget')?.shadowRoot, language)
  }, [language])

  useEffect(() => {
    let cancelled = false
    const config: OpenNagishConfig = {
      position: 'top-left',
      lang: languageRef.current,
    }

    window.OpenNagishConfig = config
    const updateTheme = () => applyWidgetTheme(slotRef.current)
    const observer = new ResizeObserver(updateTheme)
    const header = slotRef.current?.closest('header')
    if (header) observer.observe(header)
    window.addEventListener('resize', updateTheme)
    const loadWidget = () => {
      // The ESM creates one page-global widget when imported. Calling init()
      // again, or destroying it on locale changes, races its queued resize
      // clamp timeout, which still dereferences the old trigger after destroy.
      void import('open-nagish')
        .then(() => {
          if (cancelled) return
          synchronizeAccessibilityLanguage(document.getElementById('opennagish-widget')?.shadowRoot, languageRef.current)
          updateTheme()
        })
        .catch((error: unknown) => {
          console.error('OpenNagish failed to load', error)
        })
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadWidget, { once: true })
    else loadWidget()

    return () => {
      cancelled = true
      observer.disconnect()
      window.removeEventListener('resize', updateTheme)
      document.removeEventListener('DOMContentLoaded', loadWidget)
      // The package owns its global widget until page unload. Only this
      // wrapper's listeners/observers are scoped to the React component.
    }
  }, [])

  return <div className="accessibility-slot" aria-hidden="true" ref={slotRef} />
}
