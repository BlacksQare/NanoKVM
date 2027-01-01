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
 * Open a video device in the mode that looks best: the highest resolution that is useful on this
 * screen and still smooth. 4K at 60 fps does not fit through USB 3.0 uncompressed, so on a smaller
 * screen it only costs sharpness.
 */
export async function openBestVideo(deviceId: string): Promise<MediaStream> {
  const { width, height, frameRate } = await getLimits(deviceId);

  const candidates = RESOLUTIONS.filter(
    (r) => r.width <= width && r.height <= height && isUsefulOnScreen(r)
  );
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
  const [largest = { width, height }] = candidates;
  return openVideo(
    deviceId,
    { width: { ideal: largest.width }, height: { ideal: largest.height } },
    { ideal: frameRate }
  );
}

function isUsefulOnScreen({ width, height }: Resolution): boolean {
  // The controlled computer is offered 1080p and 4K only. 1440p is a 4K picture that was scaled.
  if (height === 1440) return false;
  if (height <= 1080) return true;

  const { screen, devicePixelRatio } = window;
  return screen.width * devicePixelRatio >= width && screen.height * devicePixelRatio >= height;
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
