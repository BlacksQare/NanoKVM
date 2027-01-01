import { getDefaultStore } from 'jotai';

import {
  autoConnectAtom,
  cameraPermissionAtom,
  resolutionAtom,
  serialErrorAtom,
  serialForgottenAtom,
  serialStateAtom,
  videoDeviceIdAtom,
  videoErrorAtom,
  videoStateAtom,
  videoStreamAtom
} from '@/jotai/device.ts';
import { device } from '@/libs/device';
import { camera } from '@/libs/media/camera.ts';
import { findSavedVideoInput, listInputs } from '@/libs/media/devices.ts';
import { checkPermission, requestCameraPermission } from '@/libs/media/permission.ts';
import * as storage from '@/libs/storage';

// A device that was just plugged in can refuse to open for a moment
const RETRY_DELAYS = [0, 500, 1000, 2000];

const store = getDefaultStore();

let isStarted = false;
// Set when the user disconnects, so that the devices are not connected again behind their back
let isPaused = false;

/** Connect to the devices used last time, now and whenever they are plugged in. */
export async function start(): Promise<void> {
  if (isStarted) return;
  isStarted = true;

  navigator.mediaDevices?.addEventListener('devicechange', autoConnectVideo);
  navigator.serial?.addEventListener('connect', autoConnectSerial);

  const isGranted = await checkPermission('camera');
  store.set(cameraPermissionAtom, isGranted ? 'granted' : 'prompt');

  await Promise.all([autoConnectVideo(), autoConnectSerial()]);
}

export async function requestCamera(): Promise<void> {
  const isGranted = await requestCameraPermission(store.get(resolutionAtom));
  store.set(cameraPermissionAtom, isGranted ? 'granted' : 'denied');
  await autoConnectVideo();
}

export async function connectVideo(id: string): Promise<boolean> {
  if (store.get(videoStateAtom) === 'connecting') return false;

  isPaused = false;
  store.set(videoStateAtom, 'connecting');
  store.set(videoErrorAtom, false);

  try {
    const { width, height } = store.get(resolutionAtom);
    await camera.open(id, width, height);
  } catch (err) {
    console.error('failed to open video device: ', err);
    closeVideo();
    store.set(videoErrorAtom, true);
    return false;
  }

  const stream = camera.getStream();
  stream?.getVideoTracks()[0].addEventListener('ended', () => {
    // Unplugged. A track that is stopped by the page does not fire this event.
    if (camera.getStream() === stream) closeVideo();
  });

  store.set(videoStreamAtom, stream);
  store.set(videoDeviceIdAtom, id);
  store.set(videoStateAtom, 'connected');

  const input = (await listInputs('videoinput')).find((d) => d.deviceId === id);
  storage.setVideoDevice({ id, label: input?.label ?? '' });

  return true;
}

export async function setResolution(width: number, height: number): Promise<void> {
  store.set(resolutionAtom, { width, height });
  storage.setVideoResolution(width, height);

  const id = store.get(videoDeviceIdAtom);
  if (id) await connectVideo(id);
}

/** Needs a user gesture. Does nothing if the browser's dialog is cancelled. */
export async function requestSerial(options?: SerialPortRequestOptions): Promise<void> {
  let port: SerialPort;
  try {
    port = await navigator.serial.requestPort(options);
  } catch (err) {
    console.log('no serial port selected: ', err);
    return;
  }
  await connectSerial(port);
}

/** Like requestSerial, but the browser's dialog lists only the kind of port used last time. */
export async function requestSavedSerial(): Promise<void> {
  const saved = storage.getSerialPort();
  const hasFilter = saved?.usbVendorId !== undefined;
  await requestSerial(hasFilter ? { filters: [saved as SerialPortFilter] } : undefined);
}

export function disconnect(): void {
  isPaused = true;
  closeVideo();
  device.serialPort.close();
  if (store.get(serialStateAtom) !== 'notSupported') {
    store.set(serialStateAtom, 'disconnected');
  }
}

export function setAutoConnect(isEnabled: boolean): void {
  store.set(autoConnectAtom, isEnabled);
  storage.setAutoConnect(isEnabled);
}

async function connectSerial(port: SerialPort): Promise<boolean> {
  if (store.get(serialStateAtom) === 'connecting') return false;

  isPaused = false;
  store.set(serialStateAtom, 'connecting');
  store.set(serialErrorAtom, false);

  try {
    await device.serialPort.init({
      port,
      onDisconnect: () => store.set(serialStateAtom, 'disconnected')
    });
  } catch (err) {
    console.error('failed to open serial port: ', err);
    store.set(serialStateAtom, 'disconnected');
    store.set(serialErrorAtom, true);
    return false;
  }

  store.set(serialStateAtom, 'connected');
  store.set(serialForgottenAtom, false);

  const { usbVendorId, usbProductId } = port.getInfo();
  storage.setSerialPort({ usbVendorId, usbProductId });

  return true;
}

function closeVideo(): void {
  camera.close();
  store.set(videoStreamAtom, null);
  store.set(videoDeviceIdAtom, '');
  store.set(videoStateAtom, 'disconnected');
}

function canAutoConnect(): boolean {
  return store.get(autoConnectAtom) && !isPaused;
}

async function autoConnectVideo(): Promise<void> {
  const saved = storage.getVideoDevice();
  if (!saved || store.get(cameraPermissionAtom) !== 'granted') return;

  await retry(async () => {
    if (!canAutoConnect() || store.get(videoStateAtom) !== 'disconnected') return true;

    const input = findSavedVideoInput(saved, await listInputs('videoinput'));
    return input ? connectVideo(input.deviceId) : true;
  });
}

async function autoConnectSerial(): Promise<void> {
  const saved = storage.getSerialPort();
  if (!('serial' in navigator)) return;

  await retry(async () => {
    if (!canAutoConnect() || store.get(serialStateAtom) !== 'disconnected') return true;

    // Only ports that the user has already allowed
    const ports = await navigator.serial.getPorts();
    const port = saved
      ? ports.find((p) => {
          const info = p.getInfo();
          return info.usbVendorId === saved.usbVendorId && info.usbProductId === saved.usbProductId;
        })
      : ports.length === 1
        ? ports[0]
        : undefined;

    store.set(serialForgottenAtom, !!saved && !port);
    return port ? connectSerial(port) : true;
  });
}

async function retry(attempt: () => Promise<boolean>): Promise<void> {
  for (const delay of RETRY_DELAYS) {
    await new Promise((resolve) => setTimeout(resolve, delay));
    if (await attempt()) return;
  }
}
