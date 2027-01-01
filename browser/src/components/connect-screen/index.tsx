import { useAtomValue } from 'jotai';
import { LaptopIcon, ServerIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { ControlDevice, VideoDevice } from '@/components/devices';
import { SwitchRow } from '@/components/ui/controls.tsx';
import {
  autoConnectAtom,
  cameraPermissionAtom,
  serialStateAtom,
  videoStateAtom
} from '@/jotai/device.ts';
import { requestCamera, setAutoConnect } from '@/libs/connection.ts';
import * as storage from '@/libs/storage';

import './style.css';

/** Content, not a floating control, so its surfaces are solid rather than glass. */
export const ConnectScreen = () => {
  const { t } = useTranslation();

  const permission = useAtomValue(cameraPermissionAtom);
  const videoState = useAtomValue(videoStateAtom);
  const serialState = useAtomValue(serialStateAtom);
  const isAutoConnect = useAtomValue(autoConnectAtom);

  // Known after a moment; showing nothing avoids a flash of the wrong state
  if (permission === 'unknown') return null;

  const isWaiting = permission === 'granted' && isAutoConnect && !!storage.getVideoDevice();

  return (
    <main className="connect-screen">
      <div className="connect-content">
        <Link videoState={videoState} serialState={serialState} />

        <div className="text-center">
          <h1 className="text-[22px] font-semibold leading-7">
            {t(isWaiting ? 'connect.waitingTitle' : 'connect.title')}
          </h1>
          <p className="secondary pt-1.5">
            {t(
              permission === 'granted'
                ? isWaiting
                  ? 'connect.waiting'
                  : 'connect.choose'
                : permission === 'denied'
                  ? 'camera.authorize'
                  : 'connect.permission'
            )}
          </p>
        </div>

        {permission === 'granted' ? (
          <div className="connect-card">
            <VideoDevice />
            <ControlDevice />
            <SwitchRow
              label={t('devices.autoConnect')}
              checked={isAutoConnect}
              onChange={setAutoConnect}
            />
          </div>
        ) : (
          <button type="button" className="button button-prominent" onClick={requestCamera}>
            {t('connect.allowCamera')}
          </button>
        )}
      </div>
    </main>
  );
};

type LinkProps = { videoState: string; serialState: string };

/** The two computers and the two connections between them, each lit once it is made. */
const Link = ({ videoState, serialState }: LinkProps) => {
  const { t } = useTranslation();

  return (
    <div className="link" aria-hidden>
      <div className="link-computer">
        <LaptopIcon size={34} strokeWidth={1.5} />
        <span>{t('connect.thisComputer')}</span>
      </div>
      <div className="link-cables">
        <div className="link-cable" data-state={videoState}>
          <span>{t('devices.video')}</span>
        </div>
        <div className="link-cable" data-state={serialState}>
          <span>{t('devices.control')}</span>
        </div>
      </div>
      <div className="link-computer">
        <ServerIcon size={34} strokeWidth={1.5} />
        <span>{t('connect.otherComputer')}</span>
      </div>
    </div>
  );
};
