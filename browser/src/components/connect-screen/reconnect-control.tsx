import { useState } from 'react';
import { Modal } from 'antd';
import { useAtomValue } from 'jotai';
import { useTranslation } from 'react-i18next';

import { serialForgottenAtom, serialStateAtom } from '@/jotai/device.ts';
import { getBrowser, getOperatingSystem } from '@/libs/browser';
import { requestSavedSerial } from '@/libs/connection.ts';
import * as storage from '@/libs/storage';

/** Shown over the picture while keyboard and mouse are not connected. */
export const ReconnectControl = () => {
  const { t } = useTranslation();

  const serialState = useAtomValue(serialStateAtom);
  const isForgotten = useAtomValue(serialForgottenAtom);

  const [isHelpOpen, setIsHelpOpen] = useState(false);

  if (serialState === 'connected') return null;

  const command = getPolicyCommand();

  return (
    <>
      <div
        role="status"
        className="glass fixed bottom-6 left-1/2 z-[1000] flex w-max max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-[26px] py-2 pl-5 pr-2"
      >
        {serialState === 'notSupported' ? (
          <span className="py-2 pr-3">{t('serial.notSupported')}</span>
        ) : (
          <>
            <span>{t(isForgotten ? 'control.forgotten' : 'control.missing')}</span>
            {isForgotten && command && (
              <button type="button" className="button" onClick={() => setIsHelpOpen(true)}>
                {t('control.why')}
              </button>
            )}
            <button
              type="button"
              className="button button-prominent"
              disabled={serialState === 'connecting'}
              onClick={requestSavedSerial}
            >
              {t('control.connect')}
            </button>
          </>
        )}
      </div>

      <Modal
        open={isHelpOpen}
        title={t('control.helpTitle')}
        footer={null}
        width={560}
        onCancel={() => setIsHelpOpen(false)}
      >
        <p className="py-3">{t('control.help')}</p>
        <pre className="select-all whitespace-pre-wrap break-all rounded-xl bg-black/40 p-3 font-mono text-xs">
          {command}
        </pre>
        <p className="secondary py-3">{t('control.helpAfter')}</p>
        <div className="flex justify-end">
          <button
            type="button"
            className="button button-prominent"
            onClick={() => navigator.clipboard.writeText(command ?? '')}
          >
            {t('control.copy')}
          </button>
        </div>
      </Modal>
    </>
  );
};

/**
 * On Linux, Chromium browsers forget ports without a USB serial number when they are closed. A policy can allow
 * this site to use this kind of port permanently.
 */
function getPolicyCommand(): string | null {
  const port = storage.getSerialPort();
  if (getOperatingSystem() !== 'Linux' || port?.usbVendorId === undefined) return null;

  const policy = JSON.stringify({
    SerialAllowUsbDevicesForUrls: [
      {
        devices: [{ vendor_id: port.usbVendorId, product_id: port.usbProductId }],
        urls: [window.location.origin]
      }
    ]
  });
  const directory = getBrowser().policyDirectory;

  return `sudo mkdir -p ${directory} && echo '${policy}' | sudo tee ${directory}/nanokvm-usb.json`;
}
