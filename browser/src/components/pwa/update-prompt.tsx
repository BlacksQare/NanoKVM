import { Button } from 'antd';
import { useTranslation } from 'react-i18next';
import { useRegisterSW } from 'virtual:pwa-register/react';

const UPDATE_CHECK_INTERVAL = 60 * 60 * 1000;

/** Updating reloads the page and drops the KVM session, so it only happens on request. */
export const UpdatePrompt = () => {
  const { t } = useTranslation();

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      // An installed app can stay open for days without a navigation
      setInterval(() => {
        registration.update().catch(() => {});
      }, UPDATE_CHECK_INTERVAL);
    },
    onRegisterError(err) {
      console.error('failed to register service worker: ', err);
    }
  });

  function update() {
    // The plugin does not reload if the service worker was first installed in this same session
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), {
      once: true
    });
    updateServiceWorker(true);
  }

  if (!needRefresh) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[2000] max-w-[320px] space-y-3 rounded-lg bg-neutral-800 p-4 text-sm text-white shadow-lg">
      <div>{t('pwa.updateAvailable')}</div>
      <div className="flex justify-end space-x-2">
        <Button size="small" onClick={() => setNeedRefresh(false)}>
          {t('pwa.later')}
        </Button>
        <Button size="small" type="primary" onClick={update}>
          {t('pwa.update')}
        </Button>
      </div>
    </div>
  );
};
