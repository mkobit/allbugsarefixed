import { describe, expect, it } from 'bun:test'

import { getThemeColor } from './theme'

describe('getThemeColor', () => {
  it('returns the light brand text color for light mode', () => {
    expect(getThemeColor(false)).toBe('hsl(222, 47%, 11%)')
  })

  it('returns the dark brand text color for dark mode', () => {
    expect(getThemeColor(true)).toBe('hsl(210, 40%, 98%)')
  })
})
