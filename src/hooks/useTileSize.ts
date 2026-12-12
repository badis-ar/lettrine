import { useLayoutEffect, useState, type RefObject } from 'react'

export const TILE_GAP = 5
const MAX_TILE = 62
const MIN_TILE = 18

/**
 * Calcule la taille des cases pour que la grille (cols × rows) tienne
 * entièrement dans l'élément observé, quelle que soit la taille de l'écran.
 */
export function useTileSize(ref: RefObject<HTMLElement | null>, cols: number, rows: number): number {
  const [size, setSize] = useState(0)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const { width, height } = el.getBoundingClientRect()
      const byWidth = (width - TILE_GAP * (cols - 1)) / cols
      const byHeight = (height - TILE_GAP * (rows - 1)) / rows
      setSize(Math.max(MIN_TILE, Math.floor(Math.min(byWidth, byHeight, MAX_TILE))))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, cols, rows])

  return size
}
