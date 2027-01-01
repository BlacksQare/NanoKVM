import { useRef, useState } from 'react'
import clsx from 'clsx'
import { useAtom } from 'jotai'
import { XIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Keyboard, { KeyboardButtonTheme } from 'react-simple-keyboard'
import { Drawer } from 'vaul'

import 'react-simple-keyboard/build/css/index.css'
import '@/styles/keyboard.css'

import { isKeyboardOpenAtom } from '@/jotai/keyboard.ts'
import { KeyboardReport } from '@/libs/keyboard/keyboard.ts'
import { getDevice } from '@/services'

import {
  doubleKeys,
  keyboardArrowsOptions,
  keyboardControlPadOptions,
  keyboardOptions,
  modifierKeys,
  specialKeys
} from './keys.ts'

type KeyboardProps = {
  isBigScreen: boolean
}

export const VirtualKeyboard = ({ isBigScreen }: KeyboardProps) => {
  const { t } = useTranslation()
  const [isKeyboardOpen, setIsKeyboardOpen] = useAtom(isKeyboardOpenAtom)

  const [activeModifierKeys, setActiveModifierKeys] = useState<string[]>([])

  const keyboardRef = useRef(new KeyboardReport())

  // Key down event
  async function onKeyPress(key: string): Promise<void> {
    if (modifierKeys[key]) {
      if (!activeModifierKeys.includes(key)) {
        // Save modifier key
        setActiveModifierKeys([...activeModifierKeys, key])
      } else {
        // Press and release modifier keys
        for (const modifierKey of activeModifierKeys) {
          await handleKeyEvent({ type: 'keydown', key: modifierKey })
        }
        for (const modifierKey of activeModifierKeys) {
          await handleKeyEvent({ type: 'keyup', key: modifierKey })
        }
        setActiveModifierKeys([])
      }
      return
    }

    for (const modifierKey of activeModifierKeys) {
      await handleKeyEvent({ type: 'keydown', key: modifierKey })
    }

    await handleKeyEvent({ type: 'keydown', key })
  }

  // Key up event
  async function onKeyReleased(key: string): Promise<void> {
    // Skip modifier key
    if (modifierKeys[key]) {
      return
    }

    for (const modifierKey of activeModifierKeys) {
      await handleKeyEvent({ type: 'keyup', key: modifierKey })
    }
    await handleKeyEvent({ type: 'keyup', key })

    setActiveModifierKeys([])
  }

  async function handleKeyEvent(event: { type: 'keydown' | 'keyup'; key: string }): Promise<void> {
    const code = specialKeys[event.key] ?? event.key

    const kb = keyboardRef.current
    const report = event.type === 'keydown' ? kb.keyDown(code) : kb.keyUp(code)

    // Fails if the port was just unplugged, and then there is nothing to type on
    await getDevice()
      .sendKeyboardData(report)
      .catch(() => {})
  }

  function getButtonTheme(): KeyboardButtonTheme[] {
    const theme = [{ class: 'hg-double', buttons: doubleKeys.join(' ') }]

    if (activeModifierKeys.length > 0) {
      const buttons = activeModifierKeys.join(' ')
      theme.push({ class: 'hg-highlight', buttons })
    }

    return theme
  }

  return (
    <Drawer.Root open={isKeyboardOpen} onOpenChange={setIsKeyboardOpen} modal={false}>
      <Drawer.Portal>
        <Drawer.Content
          aria-describedby={undefined}
          className={clsx(
            'glass-thick fixed right-0 bottom-4 left-0 z-[1001] mx-auto overflow-hidden rounded-[22px] p-2 outline-none',
            isBigScreen ? 'w-[836px]' : 'w-[666px]'
          )}
        >
          <Drawer.Title className="sr-only">{t('menu.keyboard')}</Drawer.Title>
          <div className="flex justify-end pb-1">
            <button
              type="button"
              className="toolbar-button"
              aria-label={t('keyboard.hide')}
              title={t('keyboard.hide')}
              onClick={() => setIsKeyboardOpen(false)}
            >
              <XIcon size={18} />
            </button>
          </div>

          <div data-vaul-no-drag className="keyboardContainer w-full">
            {/* main keyboard */}
            <Keyboard
              buttonTheme={getButtonTheme()}
              onKeyPress={onKeyPress}
              onKeyReleased={onKeyReleased}
              layoutName="default"
              {...keyboardOptions}
            />

            {/* control keyboard */}
            {isBigScreen && (
              <div className="controlArrows">
                <Keyboard
                  onKeyPress={onKeyPress}
                  onKeyReleased={onKeyReleased}
                  {...keyboardControlPadOptions}
                />

                <Keyboard
                  onKeyPress={onKeyPress}
                  onKeyReleased={onKeyReleased}
                  {...keyboardArrowsOptions}
                />
              </div>
            )}
          </div>
        </Drawer.Content>
        <Drawer.Overlay />
      </Drawer.Portal>
    </Drawer.Root>
  )
}
