import { describe, expect, it } from 'vitest'

import { ModifierBits } from '../keymap'
import { CHECKED_LAYOUTS, EXPERIMENTAL_LAYOUTS, guessLayout, toStrokes } from '../layouts'

const { LeftShift, RightAlt } = ModifierBits
const ASCII = Array.from({ length: 95 }, (_, i) => String.fromCharCode(0x20 + i)).join('')

describe('toStrokes', () => {
  // Typed with Alt and the number pad on Italian keyboards
  const MISSING: Record<string, string[]> = { it: ['`', '~'] }

  it.each(CHECKED_LAYOUTS)('types plain text with $name', ({ id }) => {
    expect(toStrokes(ASCII, id).missing).toEqual(MISSING[id] ?? [])
  })

  it.each(EXPERIMENTAL_LAYOUTS)('has usable keys for $name', ({ id }) => {
    const { characters } = toStrokes(ASCII, id)
    expect(characters.flat().every(({ code }) => code > 0 && code < 0xe0)).toBe(true)
  })

  it('types Polish letters and capitals with AltGr', () => {
    expect(toStrokes('ąĄ', 'pl').characters).toEqual([
      [{ code: 0x04, modifier: RightAlt }],
      [{ code: 0x04, modifier: RightAlt | LeftShift }]
    ])
  })

  it('combines a dead key with the next letter, or with a space', () => {
    expect(toStrokes('ê^', 'de').characters).toEqual([
      [
        { code: 0x35, modifier: 0 },
        { code: 0x08, modifier: 0 }
      ],
      [
        { code: 0x35, modifier: 0 },
        { code: 0x2c, modifier: 0 }
      ]
    ])
  })

  it('reports what it cannot type and uses one Enter for a line break', () => {
    const { characters, missing } = toStrokes('a\r\n😀', 'us')
    expect(characters).toHaveLength(2)
    expect(missing).toEqual(['😀'])
  })
})

describe('guessLayout', () => {
  it('uses the first language with a layout', () => {
    expect(guessLayout(['pl-PL', 'en-US'])).toBe('pl')
    expect(guessLayout(['en-GB'])).toBe('gb')
    expect(guessLayout(['en-US'])).toBe('us')
    expect(guessLayout([])).toBe('us')
  })
})
