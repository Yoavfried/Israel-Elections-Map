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
      border: 1px solid #454545 !important;
      border-radius: 8px !important;
      color: #f1f0ed !important;
      background: #171717 !important;
      box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35) !important;
    }

    .anid-trigger:hover,
    .anid-trigger:focus-visible {
      background: #303030 !important;
      border-color: #303030 !important;
    }

    .anid-trigger:focus-visible {
      outline: 3px solid #ededed !important;
      outline-offset: 3px !important;
    }

    .anid-trigger svg {
      width: 22px !important;
      height: 22px !important;
      fill: currentColor !important;
    }

    .anid-trigger[aria-expanded="true"] {
      color: #f1f0ed !important;
      background: #303030 !important;
      border-color: #303030 !important;
    }


    :host { color-scheme: dark; color: #f1f0ed; font-family: var(--map-ui-font, Manrope, Heebo, "Segoe UI", sans-serif); }
    .anid-panel, .anid-trigger { font-family: var(--map-ui-font, Manrope, Heebo, "Segoe UI", sans-serif); }
    button, select, input { font-family: inherit; }
    .anid-panel { top: ${Math.round((bounds?.bottom ?? 80) + 10)}px !important; right: 12px !important; bottom: auto !important; left: auto !important; max-height: calc(100dvh - ${Math.round((bounds?.bottom ?? 80) + 22)}px) !important; color: #f1f0ed; background: #101010; border: 1px solid #494949; box-shadow: 0 12px 40px #0008; }
    .anid-panel-header { color: #f1f0ed; background: #191919; border-bottom: 1px solid #383838; }
    .anid-panel-footer, .anid-category { border-color: #383838; }
    .anid-lang-select, .anid-lang-select option { color: #f1f0ed; background: #202020; border-color: #606060; color-scheme: dark; }
    .anid-category-header, .anid-feature-label { color: #ededed; }
    .anid-category-header:hover, .anid-close-btn:hover, .anid-close-btn:focus-visible { background: #292929; }
    .anid-btn, .anid-reset-btn { color: #ededed; background: #202020; border-color: #606060; }
    .anid-btn:hover, .anid-reset-btn:hover { color: #fff; background: #333; border-color: #969696; }
    .anid-btn.anid-active { color: #fff; background: #3a3a3a; border-color: #bdbdbd; }
    .anid-toggle-slider, .anid-slider { background: #484848; }
    .anid-toggle-slider::before { background: #ededed; }
    .anid-toggle input:checked + .anid-toggle-slider { background: #bdbdbd; }
    .anid-toggle input:checked + .anid-toggle-slider::before { background: #171717; }
    .anid-slider::-webkit-slider-thumb { background: #ededed; }
    .anid-slider::-moz-range-thumb { background: #ededed; }
    .anid-heading-list button, .anid-landmark-list button { color: #ededed; }
    .anid-heading-list button:hover, .anid-landmark-list button:hover { background: #292929; }
    .anid-shortcut { color: #bdbdbd; background: #202020; border-color: #494949; }
    .anid-panel-body { scrollbar-color: #606060 transparent; }
    .anid-panel-body::-webkit-scrollbar-thumb { background: #606060; }
    :is(button, select, .anid-slider):focus-visible, .anid-toggle input:focus-visible + .anid-toggle-slider { outline: 2px solid #ededed; outline-offset: 2px; }

    @media (max-width: 999px) {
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

    @media (max-width: 999px) {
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
    const header = slotRef.current?.closest('header') ?? document.querySelector('[data-map-header]')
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
