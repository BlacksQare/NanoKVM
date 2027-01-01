import { useSyncExternalStore } from 'react';
import { Select } from 'antd';
import { useAtom } from 'jotai';
import { BookIcon, DownloadIcon, SettingsIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Field, SwitchRow } from '@/components/ui/controls.tsx';
import languages from '@/i18n/languages.ts';
import { isToolbarPinnedAtom } from '@/jotai/toolbar.ts';
import { canInstall, install, subscribeInstall } from '@/libs/pwa/install.ts';
import * as storage from '@/libs/storage';

import { PanelButton } from './button.tsx';

export const SettingsPanel = () => {
  const { t, i18n } = useTranslation();
  const isInstallable = useSyncExternalStore(subscribeInstall, canInstall);
  const [isPinned, setIsPinned] = useAtom(isToolbarPinnedAtom);

  return (
    <PanelButton id="settings" label={t('settings.title')} icon={<SettingsIcon size={18} />}>
      <SwitchRow
        label={t('toolbar.pin')}
        checked={isPinned}
        onChange={(value) => {
          setIsPinned(value);
          storage.setIsToolbarPinned(value);
        }}
      />

      <Field label={t('settings.language')}>
        <Select
          aria-label={t('settings.language')}
          value={i18n.language}
          options={languages.map(({ key, name }) => ({ value: key, label: name }))}
          onChange={(value) => {
            i18n.changeLanguage(value);
            storage.setLanguage(value);
          }}
        />
      </Field>

      <div className="flex flex-col gap-2">
        {isInstallable && (
          <button type="button" className="button" onClick={install}>
            <DownloadIcon size={16} />
            {t('pwa.install')}
          </button>
        )}
        <button
          type="button"
          className="button"
          onClick={() => window.open('https://wiki.sipeed.com/nanokvmusb', '_blank')}
        >
          <BookIcon size={16} />
          {t('settings.document')}
        </button>
      </div>
    </PanelButton>
  );
};
