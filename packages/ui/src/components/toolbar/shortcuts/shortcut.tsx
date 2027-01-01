import { releaseShortcutLock, tryAcquireShortcutLock } from '@/libs/keyboard/shortcut-lock.ts'
import { sendShortcutSequence } from '@/libs/keyboard/shortcut-sequence.ts'
import { getDevice } from '@/services'

import type { Shortcut as ShortcutInterface } from './types.ts'

type ShortcutProps = {
  shortcut: ShortcutInterface
}

export const Shortcut = ({ shortcut }: ShortcutProps) => {
  async function handleClick() {
    if (!tryAcquireShortcutLock()) return

    try {
      await sendShortcutSequence(shortcut.keys, {
        send: (report) => getDevice().sendKeyboardData(report)
      })
    } catch (err) {
      console.error('failed to send shortcut: ', err)
    } finally {
      releaseShortcutLock()
    }
  }

  return (
    <button type="button" className="button" onClick={handleClick}>
      {shortcut.keys.map((key) => key.label).join(' + ')}
    </button>
  )
}
