import { useEffect, useRef, useState } from 'react';
import { CircleDotIcon, SquareIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { camera } from '@/libs/media/camera';
import { getRecordingBitrate } from '@/libs/media/quality.ts';

import { ToolbarButton } from './button.tsx';

type VideoRecorderProps = {
  onRecordingChange: (isRecording: boolean) => void;
};

export const VideoRecorder = ({ onRecordingChange }: VideoRecorderProps) => {
  const { t } = useTranslation();

  const [isRecording, setIsRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    onRecordingChange(isRecording);
  }, [isRecording, onRecordingChange]);

  const mediaRecorderRef = useRef<MediaRecorder>();
  const fileWritableRef = useRef<FileSystemWritableFileStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTimer = () => {
    stopTimer();
    startTimeRef.current = Date.now();
    setElapsedMs(0);
    timerRef.current = window.setInterval(() => {
      setElapsedMs(Date.now() - startTimeRef.current);
    }, 1000);
  };

  useEffect(() => {
    return () => {
      stopTimer();
    };
  }, []);

  const formatElapsed = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const handleStartRecording = async () => {
    const stream = camera.getStream();
    if (!stream) {
      return;
    }

    try {
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: `recording-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.webm`,
        types: [
          {
            description: 'Sipeed NanoKVM-USB Recorder',
            accept: { 'video/webm': ['.webm'] }
          }
        ]
      });

      fileWritableRef.current = await handle.createWritable();

      const recorder = new MediaRecorder(stream, {
        mimeType: 'video/webm',
        videoBitsPerSecond: getRecordingBitrate(stream.getVideoTracks()[0]),
        audioBitsPerSecond: 192_000
      });

      recorder.ondataavailable = async (event) => {
        if (event.data && event.data.size > 0) {
          if (fileWritableRef.current) {
            await fileWritableRef.current.write(event.data);
          } else {
            recorder.stop();
          }
        }
      };

      recorder.onstop = async () => {
        if (fileWritableRef.current) {
          await fileWritableRef.current.close();
          fileWritableRef.current = null;
        }
        stopTimer();
        setElapsedMs(0);
        setIsRecording(false);
      };

      recorder.start(1000);
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      startTimer();
    } catch (err) {
      console.error(err);
    }
  };

  const handleStopRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
      stopTimer();
      setElapsedMs(0);
      setIsRecording(false);
    }
  };

  if (isRecording) {
    return (
      <ToolbarButton label={t('recorder.stop')} onClick={handleStopRecording}>
        <SquareIcon size={14} className="fill-[var(--red)] text-[var(--red)]" />
        <span className="tabular-nums">{formatElapsed(elapsedMs)}</span>
      </ToolbarButton>
    );
  }

  return (
    <ToolbarButton label={t('recorder.start')} onClick={handleStartRecording}>
      <CircleDotIcon size={18} />
    </ToolbarButton>
  );
};
