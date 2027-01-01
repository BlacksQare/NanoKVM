import { PointerEvent, useEffect, useState } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { CameraIcon, CropIcon, MonitorIcon } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import { videoRotationAtom } from '@/jotai/device.ts';
import { isKeyboardEnableAtom } from '@/jotai/keyboard.ts';
import { openPanelAtom } from '@/jotai/toolbar.ts';
import { getSelectedArea, saveScreenshot } from '@/libs/media/screenshot.ts';

import { PanelButton } from './button.tsx';

const getVideo = () => document.getElementById('video') as HTMLVideoElement | null;

export const ScreenshotPanel = () => {
  const { t } = useTranslation();

  const rotation = useAtomValue(videoRotationAtom);
  const setOpenPanel = useSetAtom(openPanelAtom);
  const [isSelecting, setIsSelecting] = useState(false);

  function save(from?: Point, to?: Point) {
    setIsSelecting(false);

    const video = getVideo();
    if (!video?.videoWidth) return;

    const area = from && to ? getSelectedArea(video, from, to) : undefined;
    if (area === null) return;

    saveScreenshot(video, rotation, area).catch((err) =>
      console.error('failed to save screenshot: ', err)
    );
  }

  return (
    <>
      <PanelButton id="screenshot" label={t('screenshot.title')} icon={<CameraIcon size={18} />}>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className="button"
            onClick={() => {
              setOpenPanel(null);
              save();
            }}
          >
            <MonitorIcon size={16} />
            {t('screenshot.full')}
          </button>
          <button
            type="button"
            className="button"
            onClick={() => {
              setOpenPanel(null);
              setIsSelecting(true);
            }}
          >
            <CropIcon size={16} />
            {t('screenshot.area')}
          </button>
        </div>
      </PanelButton>

      {isSelecting &&
        createPortal(
          <AreaSelector onSelect={save} onCancel={() => setIsSelecting(false)} />,
          document.body
        )}
    </>
  );
};

type Point = { x: number; y: number };

type AreaSelectorProps = {
  onSelect: (from: Point, to: Point) => void;
  onCancel: () => void;
};

/** Covers the window, so that dragging does not reach the other computer. */
const AreaSelector = ({ onSelect, onCancel }: AreaSelectorProps) => {
  const { t } = useTranslation();
  const setIsKeyboardEnable = useSetAtom(isKeyboardEnableAtom);

  const [drag, setDrag] = useState<{ from: Point; to: Point } | null>(null);

  useEffect(() => {
    setIsKeyboardEnable(false);
    return () => setIsKeyboardEnable(true);
  }, [setIsKeyboardEnable]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      event.preventDefault();
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  const toPoint = (event: PointerEvent): Point => ({ x: event.clientX, y: event.clientY });

  return (
    <div
      className="area-selector"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        setDrag({ from: toPoint(event), to: toPoint(event) });
      }}
      onPointerMove={(event) => drag && setDrag({ ...drag, to: toPoint(event) })}
      onPointerUp={(event) => drag && onSelect(drag.from, toPoint(event))}
      onPointerCancel={onCancel}
    >
      {drag ? (
        <div
          className="area-selection"
          style={{
            left: Math.min(drag.from.x, drag.to.x),
            top: Math.min(drag.from.y, drag.to.y),
            width: Math.abs(drag.to.x - drag.from.x),
            height: Math.abs(drag.to.y - drag.from.y)
          }}
        />
      ) : (
        <p
          role="status"
          className="glass fixed left-1/2 top-6 -translate-x-1/2 rounded-full px-5 py-2.5"
        >
          {t('screenshot.hint')}
        </p>
      )}
    </div>
  );
};
