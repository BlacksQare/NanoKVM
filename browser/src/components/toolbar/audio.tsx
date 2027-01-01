import { useEffect, useState, useSyncExternalStore } from 'react';
import { Modal } from 'antd';
import { useAtomValue } from 'jotai';
import { CheckIcon, Volume2Icon, VolumeOffIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Field } from '@/components/ui/controls.tsx';
import { openPanelAtom } from '@/jotai/toolbar.ts';
import { camera } from '@/libs/media/camera.ts';
import { listInputs } from '@/libs/media/devices.ts';
import { requestMicrophonePermission } from '@/libs/media/permission.ts';
import * as storage from '@/libs/storage';
import type { AudioPreference } from '@/types.ts';

import { AudioLevel } from './audio-level.tsx';
import { PanelButton } from './button.tsx';

export const AudioPanel = () => {
  const { t } = useTranslation();

  const audio = useSyncExternalStore(camera.subscribeAudio, camera.getAudioState);

  const isOpen = useAtomValue(openPanelAtom) === 'audio';

  const [preference, setPreference] = useState<AudioPreference>(storage.getAudioPreference);
  const [inputs, setInputs] = useState<MediaDeviceInfo[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const refresh = () => {
      listInputs('audioinput')
        .then(setInputs)
        .catch((err) => console.log(err));
    };
    refresh();

    navigator.mediaDevices.addEventListener('devicechange', refresh);
    return () => navigator.mediaDevices.removeEventListener('devicechange', refresh);
  }, [isOpen]);

  async function ensurePermission(): Promise<boolean> {
    if (camera.getAudioState().status !== 'noPermission') return true;

    const isGranted = await requestMicrophonePermission();
    if (isGranted) {
      await camera.connectAudio();
    } else {
      setIsModalOpen(true);
    }
    return isGranted;
  }

  function select(value: AudioPreference) {
    setPreference(value);
    storage.setAudioPreference(value);
    camera.connectAudio();
  }

  function closeModal() {
    setIsModalOpen(false);
  }

  function renderOption(key: string, label: string, isSelected: boolean, value: AudioPreference) {
    return (
      <button
        key={key}
        type="button"
        role="radio"
        aria-checked={isSelected}
        className="option"
        onClick={() => select(value)}
      >
        <CheckIcon size={16} className={isSelected ? '' : 'invisible'} />
        <span className="truncate">{label}</span>
      </button>
    );
  }

  const stream = camera.getStream();
  const isActive = audio.status === 'active';
  const activeLabel = inputs.find((d) => d.deviceId === audio.deviceId)?.label;

  return (
    <>
      <PanelButton
        id="audio"
        label={t('audio.title')}
        icon={isActive ? <Volume2Icon size={18} /> : <VolumeOffIcon size={18} />}
        hasProblem={!isActive && audio.status !== 'off'}
        onBeforeOpen={ensurePermission}
      >
        {isActive && stream ? (
          <Field label={activeLabel ?? ''}>
            <AudioLevel key={audio.deviceId} stream={stream} />
          </Field>
        ) : (
          <div>
            {t(`audio.status.${audio.status}`)}
            {audio.error && <div className="pt-1 text-[var(--red)]">{audio.error}</div>}
          </div>
        )}

        <div className="-mx-2" role="radiogroup" aria-label={t('audio.title')}>
          {renderOption('auto', t('audio.auto'), preference.mode === 'auto', { mode: 'auto' })}
          {inputs.map((input) =>
            renderOption(
              input.deviceId,
              input.label,
              preference.mode === 'device' && preference.id === input.deviceId,
              { mode: 'device', id: input.deviceId, label: input.label }
            )
          )}
          {renderOption('off', t('audio.off'), preference.mode === 'off', { mode: 'off' })}
        </div>
      </PanelButton>

      <Modal open={isModalOpen} title={t('audio.tip')} footer={null} onCancel={closeModal}>
        <p className="whitespace-pre-line py-3">{t('audio.permission')}</p>
        <a
          className="text-white underline"
          href="https://wiki.sipeed.com/hardware/en/kvm/NanoKVM_USB/quick_start.html#Authorization"
          target="_blank"
        >
          {t('audio.viewDoc')}
        </a>
        <div className="flex justify-end pt-4">
          <button type="button" className="button button-prominent" onClick={closeModal}>
            {t('audio.ok')}
          </button>
        </div>
      </Modal>
    </>
  );
};
