import { act } from '@testing-library/react'

/** Resizes the jsdom window, so the stubbed matchMedia switches between the phone and desktop layouts. */
export function setViewportWidth(width: number) {
  act(() => {
    window.innerWidth = width
    window.dispatchEvent(new Event('resize'))
  })
}
