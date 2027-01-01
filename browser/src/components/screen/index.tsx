import { CSSProperties, useEffect, useMemo, useRef } from 'react';
import { useAtomValue } from 'jotai';

import { videoRotationAtom, videoScaleAtom, videoStreamAtom } from '@/jotai/device.ts';
import { mouseStyleAtom } from '@/jotai/mouse.ts';

export const Screen = () => {
  const stream = useAtomValue(videoStreamAtom);
  const videoScale = useAtomValue(videoScaleAtom);
  const videoRotation = useAtomValue(videoRotationAtom);
  const mouseStyle = useAtomValue(mouseStyleAtom);

  const videoRef = useRef<HTMLVideoElement>(null);
  const shouldSwapDimensions = videoRotation === 90 || videoRotation === 270;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.srcObject = stream;
    if (!stream) return;

    const unmute = () => {
      video.muted = false;
    };

    video.play().catch((err) => {
      if (err.name !== 'NotAllowedError') return;
      // After an automatic connection, Chrome may not allow sound before the first click or key
      video.muted = true;
      video.play().catch((err) => console.error('failed to play video: ', err));
      window.addEventListener('pointerdown', unmute, { capture: true, once: true });
      window.addEventListener('keydown', unmute, { capture: true, once: true });
    });

    return () => {
      window.removeEventListener('pointerdown', unmute, { capture: true });
      window.removeEventListener('keydown', unmute, { capture: true });
    };
  }, [stream]);

  const videoStyle = useMemo(() => {
    const baseStyle = {
      transformOrigin: 'center',
      maxWidth: shouldSwapDimensions ? '100vh' : '100%',
      maxHeight: shouldSwapDimensions ? '100vw' : '100%'
    };

    if (videoScale === -2) {
      return {
        ...baseStyle,
        width: '100%',
        maxHeight: undefined,
        maxWidth: undefined
      };
    }

    if (videoScale === -1) {
      return {
        ...baseStyle,
        width: '100%',
        height: '100%',
        objectFit: 'fill',
        maxHeight: undefined,
        maxWidth: undefined
      };
    }

    if (videoScale === 0) {
      return {
        ...baseStyle,
        width: shouldSwapDimensions ? '100vh' : '100%',
        height: shouldSwapDimensions ? '100vw' : '100%',
        objectFit: 'contain',
        transform: `rotate(${videoRotation}deg)`
      };
    }

    return {
      ...baseStyle,
      objectFit: 'scale-down',
      transform: `scale(${videoScale}) rotate(${videoRotation}deg)`
    };
  }, [videoScale, videoRotation, shouldSwapDimensions]);

  return (
    <video
      ref={videoRef}
      id="video"
      className={mouseStyle}
      style={videoStyle as CSSProperties}
      playsInline
    />
  );
};
