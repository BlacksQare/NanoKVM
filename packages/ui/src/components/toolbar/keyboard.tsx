import { useState } from 'react'
import { useSetAtom } from 'jotai'
import { ClipboardIcon, KeyboardIcon, KeyRoundIcon, PlusIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { SignIn } from '@/components/typing/sign-in.tsx'
import { Field } from '@/components/ui/controls.tsx'
import { isKeyboardOpenAtom, pasteTextAtom } from '@/jotai/keyboard.ts'
import { openPanelAtom } from '@/jotai/toolbar.ts'
import { getBrowser } from '@/libs/browser'
import { readClipboard } from '@/libs/browser/clipboard.ts'
import { canCaptureSystemKeys } from '@/libs/browser/fullscreen.ts'
import * as storage from '@/libs/storage'

import { PanelButton } from './button.tsx'
import { Recorder } from './shortcuts/recorder.tsx'
import { Shortcut } from './shortcuts/shortcut.tsx'
import type { Shortcut as ShortcutInterface } from './shortcuts/types.ts'

const DEFAULT_SHORTCUTS: ShortcutInterface[] = [
  {
    keys: [
      { code: 'MetaLeft', label: 'Win' },
      { code: 'Tab', label: 'Tab' }
    ]
  },
  {
    keys: [
      { code: 'ControlLeft', label: 'Ctrl' },
      { code: 'AltLeft', label: 'Alt' },
      { code: 'Delete', label: 'Del' }
    ]
  }
]

export const KeyboardPanel = () => {
  const { t } = useTranslation()

  const setIsKeyboardOpen = useSetAtom(isKeyboardOpenAtom)
  const setOpenPanel = useSetAtom(openPanelAtom)

  const setPasteText = useSetAtom(pasteTextAtom)
  const [isSignInOpen, setIsSignInOpen] = useState(false)
  const [isRecorderOpen, setIsRecorderOpen] = useState(false)
  const [custom, setCustom] = useState<ShortcutInterface[]>(() =>
    JSON.parse(storage.getShortcuts() ?? '[]')
  )

  function save(shortcuts: ShortcutInterface[]) {
    setCustom(shortcuts)
    storage.setShortcuts(JSON.stringify(shortcuts))
  }

  async function openPaste() {
    setPasteText(await readClipboard())
    setOpenPanel(null)
  }

  function toggleVirtualKeyboard() {
    setIsKeyboardOpen((isOpen) => !isOpen)
    setOpenPanel(null)
  }

  function openRecorder() {
    setIsRecorderOpen(true)
    setOpenPanel(null)
  }

  return (
    <>
      <PanelButton id="keyboard" label={t('menu.keyboard')} icon={<KeyboardIcon size={18} />}>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="button" onClick={openPaste}>
            <ClipboardIcon size={16} />
            {t('keyboard.paste')}
          </button>
          <button type="button" className="button" onClick={toggleVirtualKeyboard}>
            <KeyboardIcon size={16} />
            {t('keyboard.onScreen')}
          </button>
          <button
            type="button"
            className="button col-span-2"
            onClick={() => {
              setIsSignInOpen(true)
              setOpenPanel(null)
            }}
          >
            <KeyRoundIcon size={16} />
            {t('signIn.title')}
          </button>
        </div>

        <Field label={t('keyboard.shortcut.title')}>
          <div className="flex max-h-[240px] flex-wrap gap-2 overflow-y-auto">
            {[...custom, ...DEFAULT_SHORTCUTS].map((shortcut, index) => (
              <Shortcut key={index} shortcut={shortcut} />
            ))}
            <button type="button" className="button" onClick={openRecorder}>
              <PlusIcon size={16} />
              {t('keyboard.shortcut.custom')}
            </button>
          </div>
        </Field>

        {!canCaptureSystemKeys() && (
          <p className="secondary">
            {t(getBrowser().name === 'Brave' ? 'keyboard.shields' : 'keyboard.noSystemKeys')}
          </p>
        )}
      </PanelButton>

      {/* Outside of the panel, which closes as soon as something else is clicked */}
      {isSignInOpen && <SignIn onClose={() => setIsSignInOpen(false)} />}
      <Recorder
        shortcuts={custom}
        addShortcut={(shortcut) => save([...custom, shortcut])}
        delShortcut={(index) => save(custom.filter((_, i) => i !== index))}
        isOpen={isRecorderOpen}
        onClose={() => setIsRecorderOpen(false)}
      />
    </>
  )
}
