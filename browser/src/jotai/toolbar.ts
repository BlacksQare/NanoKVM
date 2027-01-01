import { atom } from 'jotai';

import * as storage from '@/libs/storage';

export type PanelId = 'devices' | 'display' | 'audio' | 'keyboard' | 'mouse' | 'settings';

// Only one panel can be open at a time
export const openPanelAtom = atom<PanelId | null>(null);

export const isToolbarPinnedAtom = atom(storage.getIsToolbarPinned());
