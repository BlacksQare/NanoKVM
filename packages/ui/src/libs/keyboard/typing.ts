import { mouseJiggler } from '@/libs/mouse-jiggler'
import { getDevice } from '@/services'

import type { Stroke } from './layouts.windows.ts'

/** How long a key is held, in milliseconds */
export const TYPING_SPEEDS = { fast: 15, normal: 30, slow: 90 }

const RELEASED = [0, 0, 0, 0, 0, 0, 0, 0]

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Type characters, given as the keys that each of them needs. */
export async function typeStrokes(
  characters: Stroke[][],
  speed: number,
  signal: AbortSignal,
  onProgress: (typed: number) => void
): Promise<void> {
  const pause = getPause(speed)

  try {
    for (const [index, strokes] of characters.entries()) {
      for (const { code, modifier } of strokes) {
        if (signal.aborted) return
        if (modifier) {
          // The login screen of Windows misses a modifier that arrives together with the key
          await getDevice().sendKeyboardData([modifier, 0, 0, 0, 0, 0, 0, 0])
          await sleep(pause)
        }
        await getDevice().sendKeyboardData([modifier, 0, code, 0, 0, 0, 0, 0])
        await sleep(speed)
        await getDevice().sendKeyboardData(RELEASED)
        await sleep(pause)
      }
      // Otherwise it could click somewhere else in the middle of the text
      mouseJiggler.moveEventCallback()
      onProgress(index + 1)
    }
  } finally {
    await releaseAll()
  }
}

/** Seconds that typeStrokes takes at least */
export function estimateTyping(characters: Stroke[][], speed: number): number {
  const pause = getPause(speed)
  const ms = characters
    .flat()
    .reduce((sum, { modifier }) => sum + speed + pause + (modifier ? pause : 0), 0)
  return Math.ceil(ms / 1000)
}

/** Between two keys, and between a modifier and its key */
function getPause(speed: number): number {
  return Math.ceil((speed * 2) / 3)
}

async function releaseAll(): Promise<void> {
  // Fails if the port is gone, and then nothing is pressed
  await getDevice()
    .sendKeyboardData(RELEASED)
    .catch(() => {})
}
