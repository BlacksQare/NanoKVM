import { useEffect, useRef, useState } from 'react';
import { CircleDotIcon, SquareIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { getTimestampedName } from '@/libs/download.ts';
import { camera } from '@/libs/media/camera';
import { getRecordingBitrate } from '@/libs/media/quality.ts';
import { createRecordingFile } from '@/libs/media/recording-file.ts';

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
      const file = await createRecordingFile(getTimestampedName('recording', 'webm'));
      if (!file) return;

      const recorder = new MediaRecorder(stream, {
        mimeType: 'video/webm',
        videoBitsPerSecond: getRecordingBitrate(stream.getVideoTracks()[0]),
        audioBitsPerSecond: 192_000
      });

      recorder.ondataavailable = async ({ data }) => {
        if (data.size === 0) return;
        try {
          await file.write(data);
        } catch (err) {
          console.error('failed to write recording: ', err);
          if (recorder.state !== 'inactive') recorder.stop();
        }
      };

      recorder.onstop = () => {
        file.close().catch((err) => console.error('failed to save recording: ', err));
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
