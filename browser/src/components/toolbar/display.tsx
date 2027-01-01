import { useEffect, useState } from 'react';
import { InputNumber, Select } from 'antd';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { MonitorIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Field, Segmented } from '@/components/ui/controls.tsx';
import { resolutionAtom, videoRotationAtom, videoScaleAtom } from '@/jotai/device.ts';
import { isKeyboardEnableAtom } from '@/jotai/keyboard.ts';
import { setResolution } from '@/libs/connection.ts';
import * as storage from '@/libs/storage';
import type { Resolution, Rotation } from '@/types.ts';

import { PanelButton } from './button.tsx';

const RESOLUTIONS: Resolution[] = [
  { width: 3840, height: 2160 },
  { width: 2560, height: 1440 },
  { width: 1920, height: 1080 },
  { width: 1280, height: 720 },
  { width: 800, height: 600 },
  { width: 640, height: 480 }
];

const ROTATIONS: Rotation[] = [0, 90, 180, 270];

const toKey = ({ width, height }: Resolution) => `${width} × ${height}`;

export const DisplayPanel = () => {
  const { t } = useTranslation();

  const [scale, setScale] = useAtom(videoScaleAtom);
  const [rotation, setRotation] = useAtom(videoRotationAtom);

  return (
    <PanelButton id="display" label={t('video.title')} icon={<MonitorIcon size={18} />}>
      <ResolutionField />

      <Field label={t('video.scale')}>
        <Select
          aria-label={t('video.scale')}
          value={scale}
          options={[
            { value: 0, label: t('video.fit') },
            { value: -1, label: t('video.stretch') },
            { value: -2, label: t('video.crop') },
            ...[2, 1.5, 1, 0.75, 0.5].map((value) => ({ value, label: `${value * 100}%` }))
          ]}
          onChange={(value) => {
            setScale(value);
            storage.setVideoScale(value);
          }}
        />
      </Field>

      <Field label={t('video.rotation')}>
        <Segmented
          label={t('video.rotation')}
          value={rotation}
          options={ROTATIONS.map((value) => ({ value, label: `${value}°` }))}
          onChange={(value) => {
            setRotation(value);
            storage.setVideoRotation(value);
          }}
        />
      </Field>
    </PanelButton>
  );
};

const ResolutionField = () => {
  const { t } = useTranslation();

  const resolution = useAtomValue(resolutionAtom);
  const setIsKeyboardEnable = useSetAtom(isKeyboardEnableAtom);

  const [custom, setCustom] = useState(() => storage.getCustomResolutions() ?? []);
  const [isAdding, setIsAdding] = useState(false);
  const [width, setWidth] = useState<number | null>(resolution.width);
  const [height, setHeight] = useState<number | null>(resolution.height);

  // Typed digits belong to the fields, not to the other computer
  useEffect(() => {
    if (!isAdding) return;
    setIsKeyboardEnable(false);
    return () => setIsKeyboardEnable(true);
  }, [isAdding, setIsKeyboardEnable]);

  function add() {
    if (!width || !height) return;
    storage.setCustomResolution(width, height);
    setCustom(storage.getCustomResolutions() ?? []);
    setIsAdding(false);
    setResolution(width, height);
  }

  function removeCustom() {
    storage.removeCustomResolutions();
    setCustom([]);
  }

  const resolutions = new Map(
    [...RESOLUTIONS, ...custom, resolution].map((item) => [toKey(item), item])
  );

  return (
    <Field label={t('video.resolution')}>
      <Select
        aria-label={t('video.resolution')}
        value={toKey(resolution)}
        options={[...resolutions.keys()].map((key) => ({ value: key, label: key }))}
        onChange={(key) => {
          const { width, height } = resolutions.get(key)!;
          setResolution(width, height);
        }}
      />

      {isAdding ? (
        <div className="flex items-center gap-2">
          <InputNumber
            aria-label={t('video.custom.width')}
            className="min-w-0 flex-1"
            autoFocus
            min={1}
            controls={false}
            value={width}
            onChange={setWidth}
            onPressEnter={add}
          />
          ×
          <InputNumber
            aria-label={t('video.custom.height')}
            className="min-w-0 flex-1"
            min={1}
            controls={false}
            value={height}
            onChange={setHeight}
            onPressEnter={add}
          />
          <button type="button" className="button" onClick={add}>
            {t('video.custom.add')}
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <button type="button" className="button flex-1" onClick={() => setIsAdding(true)}>
            {t('video.customResolution')}
          </button>
          {custom.length > 0 && (
            <button type="button" className="button flex-1" onClick={removeCustom}>
              {t('video.custom.remove')}
            </button>
          )}
        </div>
      )}
    </Field>
  );
};
