import { device } from '@/libs/device';
import { mouseJiggler } from '@/libs/mouse-jiggler';

import { KeyboardReport } from './keyboard.ts';
import type { Stroke } from './layouts.ts';

// Windows can take keys that are pressed and released at once for noise, for example Ctrl+Alt+Del
const SHORTCUT_INTERVAL = 40;
const SHORTCUT_HOLD = 100;

const KEY_DOWN = 30;
const KEY_UP = 20;

const RELEASED = [0, 0, 0, 0, 0, 0, 0, 0];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let isSendingShortcut = false;

/** Press the keys one after the other, hold them, and release them in reverse order. */
export async function sendShortcut(codes: string[]): Promise<void> {
  if (isSendingShortcut) return;
  isSendingShortcut = true;

  const keyboard = new KeyboardReport();
  try {
    for (const code of codes) {
      await device.sendKeyboardData(keyboard.keyDown(code));
      await sleep(SHORTCUT_INTERVAL);
    }
    await sleep(SHORTCUT_HOLD);
    for (const code of [...codes].reverse()) {
      await device.sendKeyboardData(keyboard.keyUp(code));
      await sleep(SHORTCUT_INTERVAL);
    }
  } finally {
    isSendingShortcut = false;
    await releaseAll();
  }
}

/** Type characters, given as the keys that each of them needs. */
export async function typeStrokes(
  characters: Stroke[][],
  signal: AbortSignal,
  onProgress: (typed: number) => void
): Promise<void> {
  try {
    for (const [index, strokes] of characters.entries()) {
      for (const { code, modifier } of strokes) {
        if (signal.aborted) return;
        if (modifier) {
          // The login screen of Windows misses a modifier that arrives together with the key
          await device.sendKeyboardData([modifier, 0, 0, 0, 0, 0, 0, 0]);
          await sleep(KEY_UP);
        }
        await device.sendKeyboardData([modifier, 0, code, 0, 0, 0, 0, 0]);
        await sleep(KEY_DOWN);
        await device.sendKeyboardData(RELEASED);
        await sleep(KEY_UP);
      }
      // Otherwise it could click somewhere else in the middle of the text
      mouseJiggler.moveEventCallback();
      onProgress(index + 1);
    }
  } finally {
    await releaseAll();
  }
}

/** Seconds that typeStrokes takes at least */
export function estimateTyping(characters: Stroke[][]): number {
  const ms = characters
    .flat()
    .reduce((sum, { modifier }) => sum + KEY_DOWN + KEY_UP + (modifier ? KEY_UP : 0), 0);
  return Math.ceil(ms / 1000);
}

async function releaseAll(): Promise<void> {
  // Fails if the port is gone, and then nothing is pressed
  await device.sendKeyboardData(RELEASED).catch(() => {});
}
