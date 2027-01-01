import type { SerialPortRecord } from '@nanokvm/core'
import type { AudioPreference, Resolution, Rotation, SavedVideoDevice, VideoMode } from '@/types'

const LANGUAGE_KEY = 'nanokvm-usb-language'
const VIDEO_DEVICE_ID_KEY = 'nanokvm-usb-video-device-id'
const VIDEO_DEVICE_LABEL_KEY = 'nanokvm-usb-video-device-label'
const SERIAL_PORT_KEY = 'nanokvm-usb-serial-port'
const AUTO_CONNECT_KEY = 'nanokvm-usb-auto-connect'
const AUDIO_PREFERENCE_KEY = 'nanokvm-usb-audio-preference'
const VIDEO_MODE_KEY = 'nanokvm-usb-video-mode'
const CUSTOM_RESOLUTION_KEY = 'nanokvm-usb-custom-resolution'
const VIDEO_SCALE_KEY = 'nanokvm-usb-video-scale'
const VIDEO_ROTATION_KEY = 'nanokvm-usb-video-rotation'
const IS_TOOLBAR_PINNED_KEY = 'nanokvm-usb-toolbar-pinned'
const MOUSE_STYLE_KEY = 'nanokvm-usb-mouse-style'
const MOUSE_MODE_KEY = 'nanokvm-usb-mouse-mode'
const MOUSE_SCROLL_DIRECTION_KEY = 'nanokvm-usb-mouse-scroll-direction'
const MOUSE_SCROLL_INTERVAL_KEY = 'nanokvm-usb-mouse-scroll-interval'
const MOUSE_JIGGLER_MODE_KEY = 'nanokvm-usb-mouse-jiggler-mode'
const PASTE_LAYOUT_KEY = 'nanokvm-usb-target-keyboard-layout'
const PASTE_SPEED_KEY = 'nanokvm-usb-paste-speed'
const HIDDEN_BUTTONS_KEY = 'nanokvm-usb-hidden-buttons'
const KEYBOARD_SHORTCUT_KEY = 'nanokvm-usb-keyboard-shortcut'

export function getLanguage() {
  return localStorage.getItem(LANGUAGE_KEY)
}

export function setLanguage(language: string) {
  localStorage.setItem(LANGUAGE_KEY, language)
}

export function setVideoDevice(device: SavedVideoDevice): void {
  localStorage.setItem(VIDEO_DEVICE_ID_KEY, device.id)
  localStorage.setItem(VIDEO_DEVICE_LABEL_KEY, device.label)
}

export function getVideoDevice(): SavedVideoDevice | null {
  const id = localStorage.getItem(VIDEO_DEVICE_ID_KEY)
  if (!id) return null
  return { id, label: localStorage.getItem(VIDEO_DEVICE_LABEL_KEY) ?? '' }
}

export function setSerialPort(port: SerialPortRecord): void {
  localStorage.setItem(SERIAL_PORT_KEY, JSON.stringify(port))
}

export function getSerialPort(): SerialPortRecord | null {
  const port = localStorage.getItem(SERIAL_PORT_KEY)
  return port ? (JSON.parse(port) as SerialPortRecord) : null
}

export function getAutoConnect(): boolean {
  return localStorage.getItem(AUTO_CONNECT_KEY) !== 'false'
}

export function setAutoConnect(isEnabled: boolean): void {
  localStorage.setItem(AUTO_CONNECT_KEY, String(isEnabled))
}

export function getAudioPreference(): AudioPreference {
  const preference = localStorage.getItem(AUDIO_PREFERENCE_KEY)
  if (!preference) return { mode: 'auto' }
  return JSON.parse(preference) as AudioPreference
}

export function setAudioPreference(preference: AudioPreference): void {
  localStorage.setItem(AUDIO_PREFERENCE_KEY, JSON.stringify(preference))
}

export function setVideoMode(mode: VideoMode): void {
  localStorage.setItem(VIDEO_MODE_KEY, JSON.stringify(mode))
}

export function getVideoMode(): VideoMode {
  const mode = localStorage.getItem(VIDEO_MODE_KEY)
  return mode ? (JSON.parse(mode) as VideoMode) : 'auto'
}

export function getCustomResolutions() {
  const resolution = localStorage.getItem(CUSTOM_RESOLUTION_KEY)
  if (!resolution) return
  return JSON.parse(resolution) as Resolution[]
}

export function setCustomResolution(width: number, height: number) {
  const resolutions = getCustomResolutions()
  if (resolutions?.some((r) => r.width === width && r.height === height)) {
    return
  }

  const data = resolutions ? [...resolutions, { width, height }] : [{ width, height }]
  localStorage.setItem(CUSTOM_RESOLUTION_KEY, JSON.stringify(data))
}

export function removeCustomResolutions() {
  localStorage.removeItem(CUSTOM_RESOLUTION_KEY)
}

export function getVideoScale(): number | null {
  const scale = localStorage.getItem(VIDEO_SCALE_KEY)
  const value = Number(scale)
  return scale === null || Number.isNaN(value) ? null : value
}

export function setVideoScale(scale: number): void {
  localStorage.setItem(VIDEO_SCALE_KEY, String(scale))
}

export function getVideoRotation(): Rotation | null {
  const rotation = localStorage.getItem(VIDEO_ROTATION_KEY)
  if (rotation) {
    const value = Number(rotation)
    if (value === 0 || value === 90 || value === 180 || value === 270) {
      return value as Rotation
    }
  }
  return null
}

export function setVideoRotation(rotation: Rotation): void {
  localStorage.setItem(VIDEO_ROTATION_KEY, String(rotation))
}

export function getIsToolbarPinned(): boolean {
  return localStorage.getItem(IS_TOOLBAR_PINNED_KEY) === 'true'
}

export function setIsToolbarPinned(isPinned: boolean): void {
  localStorage.setItem(IS_TOOLBAR_PINNED_KEY, String(isPinned))
}

export function getMouseStyle() {
  return localStorage.getItem(MOUSE_STYLE_KEY)
}

export function setMouseStyle(mouse: string) {
  localStorage.setItem(MOUSE_STYLE_KEY, mouse)
}

export function getMouseMode() {
  return localStorage.getItem(MOUSE_MODE_KEY)
}

export function setMouseMode(mouse: string) {
  localStorage.setItem(MOUSE_MODE_KEY, mouse)
}

export function getMouseScrollDirection(): number | null {
  const direction = localStorage.getItem(MOUSE_SCROLL_DIRECTION_KEY)
  if (direction && Number(direction)) {
    return Number(direction)
  }
  return null
}

export function setMouseScrollDirection(direction: number): void {
  localStorage.setItem(MOUSE_SCROLL_DIRECTION_KEY, String(direction))
}

export function getMouseScrollInterval(): number | null {
  const interval = localStorage.getItem(MOUSE_SCROLL_INTERVAL_KEY)
  if (interval && Number(interval)) {
    return Number(interval)
  }
  return null
}

export function setMouseScrollInterval(interval: number): void {
  localStorage.setItem(MOUSE_SCROLL_INTERVAL_KEY, String(interval))
}

export function getShortcuts(): string | null {
  return localStorage.getItem(KEYBOARD_SHORTCUT_KEY)
}

export function setShortcuts(shortcuts: string): void {
  localStorage.setItem(KEYBOARD_SHORTCUT_KEY, shortcuts)
}

export function getMouseJigglerMode(): 'enable' | 'disable' {
  const jiggler = localStorage.getItem(MOUSE_JIGGLER_MODE_KEY)
  return jiggler && jiggler === 'enable' ? 'enable' : 'disable'
}

export function setMouseJigglerMode(jiggler: 'enable' | 'disable'): void {
  localStorage.setItem(MOUSE_JIGGLER_MODE_KEY, jiggler)
}

export function getPasteLayout(): string | null {
  return localStorage.getItem(PASTE_LAYOUT_KEY)
}

export function setPasteLayout(layout: string): void {
  localStorage.setItem(PASTE_LAYOUT_KEY, layout)
}

/** How long a key is held while typing text, in milliseconds */
export function getPasteSpeed(): number | null {
  return Number(localStorage.getItem(PASTE_SPEED_KEY)) || null
}

export function setPasteSpeed(speed: number): void {
  localStorage.setItem(PASTE_SPEED_KEY, String(speed))
}

export function getHiddenButtons(): string[] {
  return JSON.parse(localStorage.getItem(HIDDEN_BUTTONS_KEY) ?? '[]') as string[]
}

export function setHiddenButtons(ids: string[]): void {
  localStorage.setItem(HIDDEN_BUTTONS_KEY, JSON.stringify(ids))
}

export function clearAllSettings(): void {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('nanokvm-')) localStorage.removeItem(key)
  }
}
