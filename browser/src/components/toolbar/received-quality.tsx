import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const INTERVAL = 1000;

/** What really arrives, measured from the displayed frames instead of the requested settings. */
export const ReceivedQuality = () => {
  const { t } = useTranslation();
  const [quality, setQuality] = useState<{ size: string; rate: number } | null>(null);

  useEffect(() => {
    const video = document.getElementById('video') as HTMLVideoElement | null;
    if (!video) return;

    let handle = 0;
    let start: { time: number; frames: number } | null = null;

    const onFrame: VideoFrameRequestCallback = (time, { presentedFrames, width, height }) => {
      // The counter starts again when another stream is opened
      if (!start || presentedFrames < start.frames) {
        start = { time, frames: presentedFrames };
      } else if (time - start.time >= INTERVAL) {
        const rate = ((presentedFrames - start.frames) * 1000) / (time - start.time);
        setQuality({ size: `${width} × ${height}`, rate: Math.round(rate) });
        start = { time, frames: presentedFrames };
      }
      handle = video.requestVideoFrameCallback(onFrame);
    };
    handle = video.requestVideoFrameCallback(onFrame);

    return () => video.cancelVideoFrameCallback(handle);
  }, []);

  return (
    <span className="secondary min-h-[18px] tabular-nums">
      {quality && t('video.receiving', quality)}
    </span>
  );
};
