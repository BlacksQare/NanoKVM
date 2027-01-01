import { useEffect, useRef, useState } from 'react'
import { useAtom, useAtomValue } from 'jotai'
import { MousePointerClickIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { useRefraction } from '@/components/ui/use-refraction.ts'
import { serialStateAtom } from '@/jotai/device.ts'
import { mouseJigglerModeAtom, mouseLockModeAtom } from '@/jotai/mouse.ts'
import { hiddenButtonsAtom, isToolbarPinnedAtom, openPanelAtom } from '@/jotai/toolbar.ts'
import type { OptionalButton } from '@/jotai/toolbar.ts'
import * as storage from '@/libs/storage'

import { AudioPanel } from './audio.tsx'
import { ToolbarButton } from './button.tsx'
import { DevicesPanel } from './devices.tsx'
import { DisplayPanel } from './display.tsx'
import { Fullscreen } from './fullscreen.tsx'
import { KeyboardPanel } from './keyboard.tsx'
import { MousePanel } from './mouse.tsx'
import { ScreenshotPanel } from './screenshot.tsx'
import { SettingsPanel } from './settings.tsx'
import { VideoRecorder } from './video-recorder.tsx'

const HIDE_DELAY_AT_START = 4000
const HIDE_DELAY = 900

export const Toolbar = () => {
  const { t } = useTranslation()

  const isControlConnected = useAtomValue(serialStateAtom) === 'connected'
  const isMouseLocked = useAtomValue(mouseLockModeAtom)
  const isPinned = useAtomValue(isToolbarPinnedAtom)
  const isPanelOpen = useAtomValue(openPanelAtom) !== null
  const hiddenButtons = useAtomValue(hiddenButtonsAtom)
  const [jigglerMode, setJigglerMode] = useAtom(mouseJigglerModeAtom)

  const [isAwake, setIsAwake] = useState(true)
  const [isRecording, setIsRecording] = useState(false)

  const toolbarRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<number>(undefined)

  useRefraction(toolbarRef)

  useEffect(() => {
    sleepAfter(HIDE_DELAY_AT_START)
    return () => window.clearTimeout(timerRef.current)
  }, [isControlConnected])

  function wake() {
    window.clearTimeout(timerRef.current)
    setIsAwake(true)
  }

  function sleepAfter(delay: number) {
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setIsAwake(false), delay)
  }

  const has = (id: OptionalButton) => !hiddenButtons.includes(id)

  function toggleJiggler() {
    const mode = jigglerMode === 'enable' ? 'disable' : 'enable'
    setJigglerMode(mode)
    storage.setMouseJigglerMode(mode)
  }

  // Hidden rather than removed, because a recording must go on
  const isVisible = !isMouseLocked && (isPinned || isAwake || isPanelOpen)

  return (
    <>
      {!isVisible && !isMouseLocked && (
        <button
          type="button"
          className="toolbar-handle"
          aria-label={t('toolbar.show')}
          data-recording={isRecording}
          onPointerEnter={wake}
          onClick={wake}
        />
      )}

      <div
        ref={toolbarRef}
        className="toolbar glass"
        role="toolbar"
        aria-label={t('toolbar.title')}
        data-hidden={!isVisible}
        onPointerEnter={wake}
        onPointerLeave={() => sleepAfter(HIDE_DELAY)}
        onFocus={wake}
        onBlur={() => sleepAfter(HIDE_DELAY)}
      >
        <DevicesPanel />
        <DisplayPanel />
        {has('audio') && <AudioPanel />}

        {isControlConnected && (
          <>
            <div className="toolbar-separator" />
            {has('keyboard') && <KeyboardPanel />}
            {has('mouse') && <MousePanel />}
            {has('jiggler') && (
              <ToolbarButton
                label={t('mouse.jiggler.title')}
                aria-pressed={jigglerMode === 'enable'}
                onClick={toggleJiggler}
              >
                <MousePointerClickIcon size={18} />
              </ToolbarButton>
            )}
          </>
        )}

        <div className="toolbar-separator" />
        {has('screenshot') && <ScreenshotPanel />}
        {(has('recorder') || isRecording) && <VideoRecorder onRecordingChange={setIsRecording} />}
        <SettingsPanel />
        {has('fullscreen') && <Fullscreen />}
      </div>
    </>
  )
}
