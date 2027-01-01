import { atom } from 'jotai';

import * as storage from '@/libs/storage';
import type { Resolution, Rotation } from '@/types.ts';

type VideoState = 'disconnected' | 'connecting' | 'connected';
type SerialState = 'notSupported' | 'disconnected' | 'connecting' | 'connected';
type CameraPermission = 'unknown' | 'prompt' | 'granted' | 'denied';

export const resolutionAtom = atom<Resolution>(
  storage.getVideoResolution() ?? { width: 1920, height: 1080 }
);

export const videoScaleAtom = atom<number>(storage.getVideoScale() ?? 0);

export const videoRotationAtom = atom<Rotation>(storage.getVideoRotation() ?? 0);

export const cameraPermissionAtom = atom<CameraPermission>('unknown');

export const videoDeviceIdAtom = atom('');
export const videoStateAtom = atom<VideoState>('disconnected');
export const videoStreamAtom = atom<MediaStream | null>(null);
export const videoErrorAtom = atom(false);

export const serialStateAtom = atom<SerialState>(
  'serial' in navigator ? 'disconnected' : 'notSupported'
);
export const serialErrorAtom = atom(false);

// The port was used before, but the browser no longer lets the page open it without asking
export const serialForgottenAtom = atom(false);

export const autoConnectAtom = atom(storage.getAutoConnect());
