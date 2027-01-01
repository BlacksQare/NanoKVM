import { useState } from 'react';

import { device } from '@/libs/device';
import { KeyboardReport } from '@/libs/keyboard/keyboard.ts';

import type { Shortcut as ShortcutInterface } from './types.ts';

type ShortcutProps = {
  shortcut: ShortcutInterface;
};

export const Shortcut = ({ shortcut }: ShortcutProps) => {
  const [isLoading, setIsLoading] = useState(false);

  async function handleClick(): Promise<void> {
    if (isLoading) return;
    setIsLoading(true);

    try {
      await sendShortcut();
    } catch (err) {
      console.log(err);
    } finally {
      setIsLoading(false);
    }
  }

  async function sendShortcut(): Promise<void> {
    const keyboard = new KeyboardReport();

    for (const key of shortcut.keys) {
      const report = keyboard.keyDown(key.code);
      await device.sendKeyboardData(report);
    }

    const report = keyboard.reset();
    await device.sendKeyboardData(report);
  }

  return (
    <button type="button" className="button" disabled={isLoading} onClick={handleClick}>
      {shortcut.keys.map((key) => key.label).join(' + ')}
    </button>
  );
};
