import { getDefaultStore } from 'jotai'

import { findSavedPort, toPortFilters, toSerialPortRecord } from '@nanokvm/core'
import type { SerialPortFilter } from '@nanokvm/core'
import {
  autoConnectAtom,
  cameraPermissionAtom,
  serialErrorAtom,
  serialForgottenAtom,
  serialStateAtom,
  videoDeviceIdAtom,
  videoErrorAtom,
  videoModeAtom,
  videoStateAtom,
  videoStreamAtom
} from '@/jotai/device.ts'
import { camera } from '@/libs/media/camera.ts'
import { findSavedVideoInput, listInputs } from '@/libs/media/devices.ts'
import { checkPermission, requestCameraPermission } from '@/libs/media/permission.ts'
import * as storage from '@/libs/storage'
import { getPlatform } from '@/services'
import type { VideoMode } from '@/types.ts'

// A device that was just plugged in can refuse to open for a moment
const RETRY_DELAYS = [0, 500, 1000, 2000]

const BAUD_RATE = 57600

const store = getDefaultStore()

let isStarted = false
// Set when the user disconnects, so that the devices are not connected again behind their back
let isPaused = false

/** Connect to the devices used last time, now and whenever they are plugged in. */
export async function start(): Promise<void> {
  if (isStarted) return
  isStarted = true

  navigator.mediaDevices?.addEventListener('devicechange', autoConnectVideo)
  const { transport } = getPlatform()
  transport.onConnect(autoConnectSerial)
  transport.onDisconnect(() => store.set(serialStateAtom, 'disconnected'))

  const isGranted = await checkPermission('camera')
  store.set(cameraPermissionAtom, isGranted ? 'granted' : 'prompt')

  await Promise.all([autoConnectVideo(), autoConnectSerial()])
}

export async function requestCamera(): Promise<void> {
  const isGranted = await requestCameraPermission()
  store.set(cameraPermissionAtom, isGranted ? 'granted' : 'denied')
  await autoConnectVideo()
}

export async function connectVideo(id: string): Promise<boolean> {
  if (store.get(videoStateAtom) === 'connecting') return false

  isPaused = false
  store.set(videoStateAtom, 'connecting')
  store.set(videoErrorAtom, false)

  try {
    await camera.open(id, store.get(videoModeAtom))
  } catch (err) {
    console.error('failed to open video device: ', err)
    closeVideo()
    store.set(videoErrorAtom, true)
    return false
  }

  const stream = camera.getStream()
  stream?.getVideoTracks()[0].addEventListener('ended', () => {
    // Unplugged. A track that is stopped by the page does not fire this event.
    if (camera.getStream() === stream) closeVideo()
  })

  store.set(videoStreamAtom, stream)
  store.set(videoDeviceIdAtom, id)
  store.set(videoStateAtom, 'connected')

  const input = (await listInputs('videoinput')).find((d) => d.deviceId === id)
  storage.setVideoDevice({ id, label: input?.label ?? '' })

  return true
}

export async function setVideoMode(mode: VideoMode): Promise<void> {
  store.set(videoModeAtom, mode)
  storage.setVideoMode(mode)

  const id = store.get(videoDeviceIdAtom)
  if (id) await connectVideo(id)
}

/**
 * Lists the ports that can be a NanoKVM-USB, or all of them with `allowAny`. Needs a user gesture,
 * and does nothing if the browser's dialog is cancelled.
 */
export async function requestSerial(filters?: SerialPortFilter[], allowAny = false): Promise<void> {
  try {
    await getPlatform().transport.request(filters, allowAny)
  } catch (err) {
    console.log('no serial port selected: ', err)
    return
  }
  await connectSerial()
}

/** Like requestSerial, but the browser's dialog lists only the kind of port used last time. */
export async function requestSavedSerial(): Promise<void> {
  await requestSerial(toPortFilters(storage.getSerialPort()))
}

export function disconnect(): void {
  isPaused = true
  closeVideo()
  getPlatform().transport.close()
  if (store.get(serialStateAtom) !== 'notSupported') {
    store.set(serialStateAtom, 'disconnected')
  }
}

export function setAutoConnect(isEnabled: boolean): void {
  store.set(autoConnectAtom, isEnabled)
  storage.setAutoConnect(isEnabled)
}

/** Without a path, this opens the port that was just chosen in the browser's dialog. */
async function connectSerial(path?: string): Promise<boolean> {
  if (store.get(serialStateAtom) === 'connecting') return false

  isPaused = false
  store.set(serialStateAtom, 'connecting')
  store.set(serialErrorAtom, false)

  try {
    const port = await getPlatform().transport.open({ path, baudRate: BAUD_RATE })
    storage.setSerialPort(toSerialPortRecord(port))
  } catch (err) {
    console.error('failed to open serial port: ', err)
    store.set(serialStateAtom, 'disconnected')
    store.set(serialErrorAtom, true)
    return false
  }

  store.set(serialStateAtom, 'connected')
  store.set(serialForgottenAtom, false)
  return true
}

function closeVideo(): void {
  camera.close()
  store.set(videoStreamAtom, null)
  store.set(videoDeviceIdAtom, '')
  store.set(videoStateAtom, 'disconnected')
}

function canAutoConnect(): boolean {
  return store.get(autoConnectAtom) && !isPaused
}

async function autoConnectVideo(): Promise<void> {
  const saved = storage.getVideoDevice()
  if (!saved || store.get(cameraPermissionAtom) !== 'granted') return

  await retry(async () => {
    if (!canAutoConnect() || store.get(videoStateAtom) !== 'disconnected') return true

    const input = findSavedVideoInput(saved, await listInputs('videoinput'))
    return input ? connectVideo(input.deviceId) : true
  })
}

async function autoConnectSerial(): Promise<void> {
  const { transport } = getPlatform()
  if (!transport.isSupported()) return

  const saved = storage.getSerialPort()

  await retry(async () => {
    if (!canAutoConnect() || store.get(serialStateAtom) !== 'disconnected') return true

    // Only ports that the user has already allowed
    const ports = await transport.grantedPorts()
    const port = saved ? findSavedPort(ports, saved) : ports.length === 1 ? ports[0] : null

    store.set(serialForgottenAtom, !!saved && !port)
    return port ? connectSerial(port.path) : true
  })
}

async function retry(attempt: () => Promise<boolean>): Promise<void> {
  for (const delay of RETRY_DELAYS) {
    await new Promise((resolve) => setTimeout(resolve, delay))
    if (await attempt()) return
  }
}
