import { useState, useSyncExternalStore } from 'react'
import { Select } from 'antd'
import { useAtom } from 'jotai'
import {
  BookIcon,
  CameraIcon,
  CircleDotIcon,
  DownloadIcon,
  KeyboardIcon,
  MaximizeIcon,
  MouseIcon,
  MousePointerClickIcon,
  RotateCcwIcon,
  SettingsIcon,
  Volume2Icon
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Field, SwitchRow } from '@/components/ui/controls.tsx'
import languages from '@/i18n/languages.ts'
import { hiddenButtonsAtom, isToolbarPinnedAtom, OPTIONAL_BUTTONS } from '@/jotai/toolbar.ts'
import type { OptionalButton } from '@/jotai/toolbar.ts'
import { canInstall, install, subscribeInstall } from '@/libs/pwa/install.ts'
import * as storage from '@/libs/storage'

import { PanelButton, ToolbarButton } from './button.tsx'

const BUTTONS: Record<OptionalButton, { icon: typeof MouseIcon; label: string }> = {
  audio: { icon: Volume2Icon, label: 'audio.title' },
  keyboard: { icon: KeyboardIcon, label: 'menu.keyboard' },
  mouse: { icon: MouseIcon, label: 'menu.mouse' },
  jiggler: { icon: MousePointerClickIcon, label: 'mouse.jiggler.title' },
  screenshot: { icon: CameraIcon, label: 'screenshot.title' },
  recorder: { icon: CircleDotIcon, label: 'recorder.start' },
  fullscreen: { icon: MaximizeIcon, label: 'toolbar.fullscreen' }
}

export const SettingsPanel = () => {
  const { t, i18n } = useTranslation()
  const isInstallable = useSyncExternalStore(subscribeInstall, canInstall)
  const [isPinned, setIsPinned] = useAtom(isToolbarPinnedAtom)

  const [hiddenButtons, setHiddenButtons] = useAtom(hiddenButtonsAtom)
  const [isConfirmingReset, setIsConfirmingReset] = useState(false)

  function toggleButton(id: string) {
    const ids = hiddenButtons.includes(id)
      ? hiddenButtons.filter((hidden) => hidden !== id)
      : [...hiddenButtons, id]
    setHiddenButtons(ids)
    storage.setHiddenButtons(ids)
  }

  function reset() {
    if (!isConfirmingReset) {
      setIsConfirmingReset(true)
      return
    }
    storage.clearAllSettings()
    window.location.reload()
  }

  return (
    <PanelButton id="settings" label={t('settings.title')} icon={<SettingsIcon size={18} />}>
      <SwitchRow
        label={t('toolbar.pin')}
        checked={isPinned}
        onChange={(value) => {
          setIsPinned(value)
          storage.setIsToolbarPinned(value)
        }}
      />

      <Field label={t('toolbar.buttons')}>
        <div className="flex justify-between">
          {OPTIONAL_BUTTONS.map((id) => {
            const { icon: Icon, label } = BUTTONS[id]
            return (
              <ToolbarButton
                key={id}
                label={t(label)}
                aria-pressed={!hiddenButtons.includes(id)}
                onClick={() => toggleButton(id)}
              >
                <Icon size={18} />
              </ToolbarButton>
            )
          })}
        </div>
      </Field>

      <Field label={t('settings.language')}>
        <Select
          aria-label={t('settings.language')}
          value={i18n.language}
          options={languages.map(({ key, name }) => ({ value: key, label: name }))}
          onChange={(value) => {
            i18n.changeLanguage(value)
            storage.setLanguage(value)
          }}
        />
      </Field>

      <div className="flex flex-col gap-2">
        {isInstallable && (
          <button type="button" className="button" onClick={install}>
            <DownloadIcon size={16} />
            {t('pwa.install')}
          </button>
        )}
        <button
          type="button"
          className="button"
          onClick={() => window.open('https://wiki.sipeed.com/nanokvmusb', '_blank')}
        >
          <BookIcon size={16} />
          {t('settings.document')}
        </button>
        <button
          type="button"
          className={isConfirmingReset ? 'button text-[var(--red)]' : 'button'}
          onClick={reset}
        >
          <RotateCcwIcon size={16} />
          {t(isConfirmingReset ? 'settings.confirmReset' : 'settings.reset')}
        </button>
      </div>
    </PanelButton>
  )
}
