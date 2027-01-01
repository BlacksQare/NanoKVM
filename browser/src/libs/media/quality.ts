import type { Resolution } from '@/types.ts';

export const RESOLUTIONS: Resolution[] = [
  { width: 3840, height: 2160 },
  { width: 2560, height: 1440 },
  { width: 1920, height: 1080 },
  { width: 1280, height: 720 },
  { width: 800, height: 600 },
  { width: 640, height: 480 }
];

// Below this, moving the mouse and scrolling look choppy
const SMOOTH_FRAME_RATE = 50;
const DEFAULT_FRAME_RATE = 60;

/**
 * Open a video device in its best mode: the highest resolution that is still smooth. A device can
 * offer 4K at 30 fps and 1080p at 60 fps, and `ideal` constraints alone do not say which one wins.
 */
export async function openBestVideo(deviceId: string): Promise<MediaStream> {
  const { width, height, frameRate } = await getLimits(deviceId);

  const candidates = RESOLUTIONS.filter((r) => r.width <= width && r.height <= height);
  for (const resolution of candidates) {
    try {
      return await openVideo(
        deviceId,
        { width: { exact: resolution.width }, height: { exact: resolution.height } },
        { min: SMOOTH_FRAME_RATE, ideal: frameRate }
      );
    } catch (err) {
      // This mode does not exist; the device was not opened. Anything else is a real failure.
      if (!(err instanceof Error) || err.name !== 'OverconstrainedError') throw err;
    }
  }

  // Nothing is smooth, so take the highest resolution
  const [largest = RESOLUTIONS[0]] = candidates;
  return openVideo(
    deviceId,
    { width: { ideal: largest.width }, height: { ideal: largest.height } },
    { ideal: frameRate }
  );
}

/** Open a video device in the supported mode that is closest to a resolution. */
export async function openVideoAt(deviceId: string, resolution: Resolution): Promise<MediaStream> {
  const { frameRate } = await getLimits(deviceId);
  return openVideo(
    deviceId,
    { width: { ideal: resolution.width }, height: { ideal: resolution.height } },
    { ideal: frameRate }
  );
}

function openVideo(
  deviceId: string,
  size: { width: ConstrainULong; height: ConstrainULong },
  frameRate: ConstrainDouble
): Promise<MediaStream> {
  const video = {
    deviceId: { exact: deviceId },
    ...size,
    frameRate,
    // Only modes of the device itself, never a picture that was scaled by the browser
    resizeMode: 'none'
  };
  return navigator.mediaDevices.getUserMedia({ video, audio: false });
}

async function getLimits(deviceId: string): Promise<Resolution & { frameRate: number }> {
  const devices = await navigator.mediaDevices.enumerateDevices();
  const device = devices.find((d) => d.kind === 'videoinput' && d.deviceId === deviceId);
  const limits = (device as InputDeviceInfo | undefined)?.getCapabilities?.();

  return {
    width: limits?.width?.max ?? RESOLUTIONS[0].width,
    height: limits?.height?.max ?? RESOLUTIONS[0].height,
    frameRate: limits?.frameRate?.max ?? DEFAULT_FRAME_RATE
  };
}

/** Bits per second for a recording in which text stays sharp. Chrome's default is 2.5 Mbit/s. */
export function getRecordingBitrate(track: MediaStreamTrack): number {
  const { width = 1920, height = 1080, frameRate = DEFAULT_FRAME_RATE } = track.getSettings();
  return Math.round(width * height * frameRate * 0.1);
}
