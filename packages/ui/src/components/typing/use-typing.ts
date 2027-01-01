import { useEffect, useRef, useState } from 'react'
import { useAtomValue, useSetAtom } from 'jotai'

import { isKeyboardEnableAtom, typingSpeedAtom } from '@/jotai/keyboard.ts'
import type { Stroke } from '@/libs/keyboard/layouts.windows.ts'
import { typeStrokes } from '@/libs/keyboard/typing.ts'

/** For a dialog that types: while it is open, the keys of this computer belong to the dialog. */
export function useTyping() {
  const speed = useAtomValue(typingSpeedAtom)
  const setIsKeyboardEnable = useSetAtom(isKeyboardEnableAtom)

  // How many characters are typed, or null while nothing is being typed
  const [typed, setTyped] = useState<number | null>(null)
  const [hasFailed, setHasFailed] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    setIsKeyboardEnable(false)
    return () => {
      abortRef.current?.abort()
      setIsKeyboardEnable(true)
    }
  }, [setIsKeyboardEnable])

  /** Resolves to whether everything was sent, or typing was stopped. */
  async function type(characters: Stroke[][]): Promise<boolean> {
    const abort = new AbortController()
    abortRef.current = abort
    setHasFailed(false)
    setTyped(0)

    try {
      await typeStrokes(characters, speed, abort.signal, setTyped)
      return true
    } catch (err) {
      console.error('failed to type text: ', err)
      setHasFailed(true)
      return false
    } finally {
      setTyped(null)
    }
  }

  return { typed, speed, hasFailed, type, stop: () => abortRef.current?.abort() }
}
