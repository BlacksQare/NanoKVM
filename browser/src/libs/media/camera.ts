import { listInputs, pickAudioInput } from '@/libs/media/devices.ts';
import { checkPermission } from '@/libs/media/permission.ts';
import * as storage from '@/libs/storage';

export type AudioStatus =
  | 'off' // turned off by the user, or no video is open
  | 'active'
  | 'noPermission'
  | 'noInputs' // the browser reports no audio inputs at all
  | 'notFound' // there are inputs, but none was recognized as the capture card
  | 'failed';

export type AudioState = {
  status: AudioStatus;
  deviceId?: string;
  error?: string;
};

class Camera {
  id: string = '';
  width: number = 1920;
  height: number = 1080;
  stream: MediaStream | null = null;

  private audioState: AudioState = { status: 'off' };
  private audioListeners = new Set<() => void>();
  private audioRequest = 0;

  constructor() {
    // Undefined when the page is not served from a secure context
    navigator.mediaDevices?.addEventListener('devicechange', () => {
      if (this.stream && this.audioState.status !== 'active') {
        this.connectAudio();
      }
    });
  }

  public async open(id: string, width: number, height: number) {
    if (!id) {
      return;
    }

    this.close();

    const video = {
      deviceId: { exact: id },
      width: { ideal: width },
      height: { ideal: height },
      frameRate: { ideal: 60 },
      latency: { ideal: 0 },
      resizeMode: 'none'
    };

    this.id = id;
    this.width = width;
    this.height = height;

    this.stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });

    await this.connectAudio();
  }

  public async updateResolution(width: number, height: number) {
    return this.open(this.id, width, height);
  }

  /** (Re)connect audio to the open stream. Never rejects: see getAudioState() for the outcome. */
  public async connectAudio(): Promise<void> {
    const stream = this.stream;
    if (!stream) return;

    const request = ++this.audioRequest;
    const isStale = () => request !== this.audioRequest;

    stream.getAudioTracks().forEach((track) => {
      track.stop();
      stream.removeTrack(track);
    });

    const preference = storage.getAudioPreference();
    if (preference.mode === 'off') {
      this.setAudioState({ status: 'off' });
      return;
    }

    try {
      const inputs = await listInputs('audioinput');
      const isGranted = await checkPermission('microphone');
      const cameras = await listInputs('videoinput');
      if (isStale()) return;

      if (inputs.length === 0) {
        this.setAudioState({ status: 'noInputs' });
        return;
      }
      if (!isGranted) {
        this.setAudioState({ status: 'noPermission' });
        return;
      }

      const camera = cameras.find((d) => d.deviceId === this.id);
      const input = pickAudioInput(preference, camera, inputs);
      if (!input) {
        console.warn('no audio input matches', camera?.label, 'in', inputs);
        this.setAudioState({ status: 'notFound' });
        return;
      }

      const audio = {
        deviceId: { exact: input.deviceId },
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        sampleRate: 48000,
        latency: 0
      };
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio });
      const [track] = audioStream.getAudioTracks();

      if (isStale()) {
        track.stop();
        return;
      }

      track.addEventListener('ended', () => {
        if (!isStale()) this.connectAudio();
      });
      stream.addTrack(track);
      this.setAudioState({ status: 'active', deviceId: input.deviceId });
    } catch (err) {
      console.error('failed to open audio input: ', err);
      if (!isStale()) this.setAudioState({ status: 'failed', error: String(err) });
    }
  }

  public close(): void {
    this.audioRequest++;
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    this.setAudioState({ status: 'off' });
  }

  public getStream(): MediaStream | null {
    return this.stream;
  }

  public isOpen(): boolean {
    return this.stream !== null;
  }

  public getAudioState = (): AudioState => this.audioState;

  public subscribeAudio = (listener: () => void): (() => void) => {
    this.audioListeners.add(listener);
    return () => this.audioListeners.delete(listener);
  };

  private setAudioState(state: AudioState): void {
    this.audioState = state;
    this.audioListeners.forEach((listener) => listener());
  }
}

export const camera = new Camera();
