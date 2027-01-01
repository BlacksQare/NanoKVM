import { useAtomValue } from 'jotai';
import { PlugIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { ControlDevice, VideoDevice } from '@/components/devices';
import { SwitchRow } from '@/components/ui/controls.tsx';
import { autoConnectAtom, serialStateAtom } from '@/jotai/device.ts';
import { disconnect, setAutoConnect } from '@/libs/connection.ts';

import { PanelButton } from './button.tsx';

export const DevicesPanel = () => {
  const { t } = useTranslation();
  const serialState = useAtomValue(serialStateAtom);
  const isAutoConnect = useAtomValue(autoConnectAtom);

  return (
    <PanelButton
      id="devices"
      label={t('devices.title')}
      icon={<PlugIcon size={18} />}
      hasProblem={serialState !== 'connected'}
    >
      <VideoDevice />
      <ControlDevice />
      <SwitchRow
        label={t('devices.autoConnect')}
        checked={isAutoConnect}
        onChange={setAutoConnect}
      />
      <button type="button" className="button" onClick={disconnect}>
        {t('devices.disconnect')}
      </button>
    </PanelButton>
  );
};
