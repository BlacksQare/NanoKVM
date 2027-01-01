import { useEffect, useState, useSyncExternalStore } from 'react';
import { Button, Divider, Modal, Popover } from 'antd';
import clsx from 'clsx';
import { Volume2Icon, VolumeOffIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { camera } from '@/libs/media/camera.ts';
import { listInputs } from '@/libs/media/devices.ts';
import { requestMicrophonePermission } from '@/libs/media/permission.ts';
import * as storage from '@/libs/storage';
import type { AudioPreference } from '@/types.ts';

import { Level } from './level.tsx';

export const Audio = () => {
  const { t } = useTranslation();

  const audio = useSyncExternalStore(camera.subscribeAudio, camera.getAudioState);

  const [preference, setPreference] = useState<AudioPreference>(storage.getAudioPreference);
  const [inputs, setInputs] = useState<MediaDeviceInfo[]>([]);
  const [isOpen, setIsOpen] = useState(false);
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

  async function handleOpenChange(open: boolean) {
    if (open && audio.status === 'noPermission') {
      const granted = await requestMicrophonePermission();
      if (!granted) {
        setIsModalOpen(true);
        return;
      }
      await camera.connectAudio();
    }
    setIsOpen(open);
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
      <div
        key={key}
        className={clsx(
          'cursor-pointer truncate rounded px-2 py-1.5 hover:bg-neutral-700/60',
          isSelected ? 'text-blue-500' : 'text-white'
        )}
        onClick={() => select(value)}
      >
        {label}
      </div>
    );
  }

  const stream = camera.getStream();
  const activeLabel = inputs.find((d) => d.deviceId === audio.deviceId)?.label;

  const content = (
    <div className="w-[300px] text-sm">
      {audio.status === 'active' && stream ? (
        <div className="space-y-2 px-2 py-1">
          <div className="truncate text-xs text-neutral-400">{activeLabel}</div>
          <Level key={audio.deviceId} stream={stream} />
        </div>
      ) : (
        <div className="px-2 py-1 text-xs text-neutral-400">
          {t(`audio.status.${audio.status}`)}
          {audio.error && <div className="pt-1 text-red-400">{audio.error}</div>}
        </div>
      )}

      <Divider style={{ margin: '5px 0 5px 0' }} />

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
  );

  return (
    <>
      <Popover
        content={content}
        placement="bottomLeft"
        trigger="click"
        arrow={false}
        open={isOpen}
        onOpenChange={handleOpenChange}
        destroyOnHidden
      >
        <div
          className={clsx(
            'flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded hover:bg-neutral-700/70 hover:text-white',
            audio.status === 'active' || audio.status === 'off'
              ? 'text-neutral-300'
              : 'text-amber-400'
          )}
        >
          {audio.status === 'active' ? <Volume2Icon size={18} /> : <VolumeOffIcon size={18} />}
        </div>
      </Popover>

      <Modal open={isModalOpen} title={t('audio.tip')} footer={null} onCancel={closeModal}>
        <div className="whitespace-pre-line py-5">{t('audio.permission')}</div>
        <a
          href="https://wiki.sipeed.com/hardware/en/kvm/NanoKVM_USB/quick_start.html#Authorization"
          target="_blank"
        >
          {t('audio.viewDoc')}
        </a>

        <div className="flex w-full justify-center pt-8">
          <Button type="primary" className="min-w-20" onClick={closeModal}>
            {t('audio.ok')}
          </Button>
        </div>
      </Modal>
    </>
  );
};
