import type { AudioPreference, SavedVideoDevice } from '@/types.ts';

// Names used by the NanoKVM-USB capture chip and similar HDMI grabbers.
const CAPTURE_AUDIO_PATTERN =
  /usb ?3|usb digital audio|hdmi|capture|nanokvm|sipeed|macrosilicon|ms21\d\d/i;

const USB_MODEL_PATTERN = /\(([0-9a-f]{4}:[0-9a-f]{4})\)$/i;

export async function listInputs(kind: 'videoinput' | 'audioinput'): Promise<MediaDeviceInfo[]> {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices.filter(
    // "default" and "communications" are aliases of real devices
    (d) => d.kind === kind && d.deviceId !== 'default' && d.deviceId !== 'communications'
  );
}

/**
 * Find the audio input that belongs to a capture card.
 *
 * Chrome does not know which microphone belongs to which camera: a camera's `groupId` is guessed by
 * looking for the camera's label inside the audio labels. On Linux the audio labels come from
 * PipeWire/PulseAudio, so the guess can break after a system update. `groupId` is therefore only
 * the first thing to try.
 *
 * Returns undefined rather than guessing between candidates, so that an unrelated microphone is
 * never played back through the speakers.
 */
export function matchAudioInput(
  video: MediaDeviceInfo | undefined,
  audioInputs: MediaDeviceInfo[]
): MediaDeviceInfo | undefined {
  const looksLikeCapture = (d: MediaDeviceInfo) => CAPTURE_AUDIO_PATTERN.test(d.label);

  if (video?.groupId) {
    const group = audioInputs.filter((d) => d.groupId === video.groupId);
    const match = onlyOne(group) ?? onlyOne(group.filter(looksLikeCapture));
    if (match) return match;
  }

  const model = video?.label.match(USB_MODEL_PATTERN)?.[1];
  if (model) {
    const match = onlyOne(
      audioInputs.filter((d) => d.label.match(USB_MODEL_PATTERN)?.[1] === model)
    );
    if (match) return match;
  }

  return onlyOne(audioInputs.filter(looksLikeCapture));
}

/** Ids change when site data is cleared, so fall back to the name if it is unambiguous. */
export function findSavedVideoInput(
  saved: SavedVideoDevice,
  videoInputs: MediaDeviceInfo[]
): MediaDeviceInfo | undefined {
  return (
    videoInputs.find((d) => d.deviceId === saved.id) ??
    onlyOne(videoInputs.filter((d) => saved.label && d.label === saved.label))
  );
}

export function pickAudioInput(
  preference: AudioPreference,
  video: MediaDeviceInfo | undefined,
  audioInputs: MediaDeviceInfo[]
): MediaDeviceInfo | undefined {
  if (preference.mode === 'device') {
    const saved =
      audioInputs.find((d) => d.deviceId === preference.id) ??
      audioInputs.find((d) => d.label && d.label === preference.label);
    if (saved) return saved;
  }

  return matchAudioInput(video, audioInputs);
}

function onlyOne<T>(items: T[]): T | undefined {
  return items.length === 1 ? items[0] : undefined;
}
