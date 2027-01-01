import { useEffect, useState } from 'react';
import { Select } from 'antd';
import { useAtom, useAtomValue } from 'jotai';
import { useTranslation } from 'react-i18next';

import { resolutionAtom, videoDeviceIdAtom, videoStateAtom } from '@/jotai/device.ts';
import { camera } from '@/libs/media/camera';
import { listInputs } from '@/libs/media/devices.ts';
import * as storage from '@/libs/storage';

type VideoProps = {
  setErrMsg: (msg: string) => void;
};

export const Video = ({ setErrMsg }: VideoProps) => {
  const { t } = useTranslation();

  const resolution = useAtomValue(resolutionAtom);
  const [videoDeviceId, setVideoDeviceId] = useAtom(videoDeviceIdAtom);
  const [videoState, setVideoState] = useAtom(videoStateAtom);

  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);

  useEffect(() => {
    getDevices();
  }, []);

  async function getDevices() {
    try {
      setDevices(await listInputs('videoinput'));
    } catch (err) {
      console.log(err);
      setErrMsg(t('camera.failed'));
    }
  }

  async function selectVideo(videoId: string) {
    if (videoState === 'connecting') return;

    if (!videoId) {
      setVideoDeviceId('');
      return;
    }

    setVideoState('connecting');
    setErrMsg('');

    try {
      await camera.open(videoId, resolution.width, resolution.height);
    } catch (err) {
      console.log(err);
      setErrMsg(t('camera.failed'));
      setVideoState('disconnected');
      return;
    }

    const video = document.getElementById('video') as HTMLVideoElement;
    if (!video) return;

    video.srcObject = camera.getStream();

    setVideoState('connected');
    setVideoDeviceId(videoId);
    storage.setVideoDevice(videoId);
  }

  return (
    <Select
      value={videoDeviceId || undefined}
      style={{ width: 250 }}
      options={devices}
      fieldNames={{
        value: 'deviceId',
        label: 'label'
      }}
      allowClear={true}
      loading={videoState === 'connecting'}
      placeholder={t('modal.selectVideo')}
      onChange={selectVideo}
      onClick={getDevices}
    />
  );
};
