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
    <div className="glass-thick fixed bottom-6 right-6 z-[2000] max-w-[320px] space-y-4 rounded-[22px] p-4">
      <div>{t('pwa.updateAvailable')}</div>
      <div className="flex justify-end space-x-2">
        <button type="button" className="button" onClick={() => setNeedRefresh(false)}>
          {t('pwa.later')}
        </button>
        <button type="button" className="button button-prominent" onClick={update}>
          {t('pwa.update')}
        </button>
      </div>
    </div>
  );
};
