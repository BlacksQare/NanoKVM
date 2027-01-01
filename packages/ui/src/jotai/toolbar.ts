import { atom } from 'jotai'

import * as storage from '@/libs/storage'

export type PanelId =
  'devices' | 'display' | 'audio' | 'keyboard' | 'mouse' | 'screenshot' | 'settings'

// Only one panel can be open at a time
export const openPanelAtom = atom<PanelId | null>(null)

export const isToolbarPinnedAtom = atom(storage.getIsToolbarPinned())

// Buttons that can be hidden. The others are needed to connect or to show a button again.
export const OPTIONAL_BUTTONS = [
  'audio',
  'keyboard',
  'mouse',
  'jiggler',
  'screenshot',
  'recorder',
  'fullscreen'
] as const

export type OptionalButton = (typeof OPTIONAL_BUTTONS)[number]

export const hiddenButtonsAtom = atom<string[]>(storage.getHiddenButtons())
