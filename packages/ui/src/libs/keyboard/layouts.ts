import { ModifierBits } from './keymap.ts'
import { GENERATED_LAYOUTS } from './layouts.generated.ts'
import { getWindowsStrokes, WINDOWS_LAYOUTS } from './layouts.windows.ts'
import type { Stroke, WindowsLayoutId } from './layouts.windows.ts'

export type LayoutMap = Record<
  string,
  { code: number; shift?: boolean; altGr?: boolean; deadKey?: boolean }
>

type LayoutName = { id: string; name: string }

/** Written by hand from what Windows uses, including accents */
export const CHECKED_LAYOUTS = toNames(WINDOWS_LAYOUTS)

/** Made from Linux data. Some of their symbols are on other keys on Windows. */
export const EXPERIMENTAL_LAYOUTS = toNames(GENERATED_LAYOUTS).filter(({ id }) => !isChecked(id))

function toNames(layouts: Record<string, { name: string }>): LayoutName[] {
  return Object.entries(layouts).map(([id, { name }]) => ({ id, name }))
}

function isChecked(id: string): id is WindowsLayoutId {
  return Object.hasOwn(WINDOWS_LAYOUTS, id)
}

export function isLayoutId(id: string | null): id is string {
  return id !== null && (isChecked(id) || Object.hasOwn(GENERATED_LAYOUTS, id))
}

/** The layout of this computer's language is the best guess for the other computer. */
export function guessLayout(languages: readonly string[]): string {
  for (const language of languages) {
    if (language === 'en-GB') return 'gb'
    const id = language.split('-')[0]
    if (isChecked(id)) return id
  }
  return 'us'
}

/**
 * The keys to press, one after the other, for every character that can be typed, and the
 * characters that the layout does not have.
 */
export function toStrokes(
  text: string,
  layoutId: string
): { characters: Stroke[][]; missing: string[] } {
  const getStrokes = isChecked(layoutId)
    ? getWindowsStrokes(layoutId)
    : getGeneratedStrokes(GENERATED_LAYOUTS[layoutId].map)

  const characters: Stroke[][] = []
  const missing = new Set<string>()

  for (const char of text.replace(/\r\n?/g, '\n').normalize('NFC')) {
    const strokes = getStrokes(char)
    if (strokes) characters.push(strokes)
    else missing.add(char)
  }
  return { characters, missing: [...missing] }
}

function getGeneratedStrokes(map: LayoutMap): (char: string) => Stroke[] | undefined {
  return (char) => {
    if (!Object.hasOwn(map, char)) return undefined

    const { code, shift, altGr, deadKey } = map[char]
    const modifier = (shift ? ModifierBits.LeftShift : 0) | (altGr ? ModifierBits.RightAlt : 0)
    // A space makes a dead key print on its own
    const space = { code: 0x2c, modifier: 0 }
    return deadKey ? [{ code, modifier }, space] : [{ code, modifier }]
  }
}
