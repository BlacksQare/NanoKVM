import { atom } from 'jotai'

import { guessLayout, isLayoutId } from '@/libs/keyboard/layouts.ts'
import { TYPING_SPEEDS } from '@/libs/keyboard/typing.ts'
import * as storage from '@/libs/storage'

export const isKeyboardEnableAtom = atom(true)

export const isKeyboardOpenAtom = atom(false)

// The text to paste, or null while the dialog is closed
export const pasteTextAtom = atom<string | null>(null)

// The keyboard layout that is set on the other computer
const savedLayout = storage.getPasteLayout()
export const layoutAtom = atom(
  isLayoutId(savedLayout) ? savedLayout : guessLayout(navigator.languages)
)

export const typingSpeedAtom = atom<number>(storage.getPasteSpeed() ?? TYPING_SPEEDS.normal)
