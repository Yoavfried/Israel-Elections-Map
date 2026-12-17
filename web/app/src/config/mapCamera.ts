export const DESKTOP_MAP_BREAKPOINT = 1000

export interface MapCamera {
  center: [number, number]
  zoom: number
}

export function initialMapCamera(viewportWidth: number): MapCamera {
  return {
    center: [34.81, 32.08] as [number, number],
    zoom: viewportWidth >= DESKTOP_MAP_BREAKPOINT ? 10.6 : 9.5,
  }
}

export function selectionCameraPadding(
  viewportWidth: number,
  mapHeight: number,
  resultSheetHeight = 0,
) {
  if (viewportWidth >= DESKTOP_MAP_BREAKPOINT) {
    return { top: 40, right: 40, bottom: 48, left: 40 }
  }
  // Reserve the actual result sheet, while keeping a usable map viewport on
  // short phones. The desktop sidebar consumes no space inside the map.
  const bottom = Math.min(Math.max(resultSheetHeight + 24, 64), Math.max(64, mapHeight - 180))
  return { top: Math.min(90, Math.max(32, mapHeight - bottom - 100)), right: 24, bottom, left: 24 }
}
