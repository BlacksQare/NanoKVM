import { atom } from 'jotai';

import * as storage from '@/libs/storage';

// mouse cursor style
export const mouseStyleAtom = atom(storage.getMouseStyle() ?? 'cursor-default');

// mouse mode: absolute or relative
export const mouseModeAtom = atom(storage.getMouseMode() ?? 'absolute');

// mouse scroll direction: 1 or -1
export const scrollDirectionAtom = atom((storage.getMouseScrollDirection() ?? -1) > 0 ? 1 : -1);

// mouse scroll interval (unit: ms)
export const scrollIntervalAtom = atom(storage.getMouseScrollInterval() ?? 0);

// mouse jiggler mode: enable or disable
export const mouseJigglerModeAtom = atom(storage.getMouseJigglerMode());

// whether the pointer is locked to the video (relative mode)
export const mouseLockModeAtom = atom(false);
