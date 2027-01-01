import { useEffect, useState } from 'react';
import { Select } from 'antd';
import { useAtomValue } from 'jotai';
import { CheckIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Field } from '@/components/ui/controls.tsx';
import {
  serialErrorAtom,
  serialStateAtom,
  videoDeviceIdAtom,
  videoErrorAtom,
  videoStateAtom
} from '@/jotai/device.ts';
import { connectVideo, requestSerial } from '@/libs/connection.ts';
import { listInputs } from '@/libs/media/devices.ts';

export const VideoDevice = () => {
  const { t } = useTranslation();

  const videoDeviceId = useAtomValue(videoDeviceIdAtom);
  const videoState = useAtomValue(videoStateAtom);
  const hasError = useAtomValue(videoErrorAtom);

  const [inputs, setInputs] = useState<MediaDeviceInfo[]>([]);

  useEffect(() => {
    const refresh = () => {
      listInputs('videoinput')
        .then(setInputs)
        .catch((err) => console.log(err));
    };
    refresh();

    navigator.mediaDevices.addEventListener('devicechange', refresh);
    return () => navigator.mediaDevices.removeEventListener('devicechange', refresh);
  }, []);

  return (
    <Field label={t('devices.video')}>
      <Select
        aria-label={t('devices.video')}
        className="w-full"
        value={videoDeviceId || undefined}
        options={inputs.map((input) => ({ value: input.deviceId, label: input.label }))}
        loading={videoState === 'connecting'}
        placeholder={t('devices.chooseVideo')}
        notFoundContent={t('devices.noVideo')}
        onChange={connectVideo}
      />
      {hasError && <span className="text-[var(--red)]">{t('camera.failed')}</span>}
    </Field>
  );
};

export const ControlDevice = ({ isProminent }: { isProminent?: boolean }) => {
  const { t } = useTranslation();

  const serialState = useAtomValue(serialStateAtom);
  const hasError = useAtomValue(serialErrorAtom);

  if (serialState === 'notSupported') {
    return (
      <Field label={t('devices.control')}>
        <span>{t('serial.notSupported')}</span>
      </Field>
    );
  }

  const isConnected = serialState === 'connected';

  return (
    <Field label={t('devices.control')}>
      <div className="flex items-center justify-between gap-3">
        {isConnected && (
          <span className="flex items-center gap-1.5">
            <CheckIcon size={16} className="text-[var(--green)]" />
            {t('devices.connected')}
          </span>
        )}
        <button
          type="button"
          className={`button ${isConnected ? '' : 'flex-1'} ${isProminent && !isConnected ? 'button-prominent' : ''}`}
          disabled={serialState === 'connecting'}
          onClick={() => requestSerial()}
        >
          {isConnected ? t('devices.change') : t('devices.choosePort')}
        </button>
      </div>
      {!isConnected && (
        <button
          type="button"
          className="secondary self-start underline"
          onClick={() => requestSerial({})}
        >
          {t('devices.allPorts')}
        </button>
      )}
      {hasError && <span className="text-[var(--red)]">{t('serial.failed')}</span>}
    </Field>
  );
};
