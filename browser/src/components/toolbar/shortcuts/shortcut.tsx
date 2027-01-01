import { sendShortcut } from '@/libs/keyboard/typing.ts';

import type { Shortcut as ShortcutInterface } from './types.ts';

type ShortcutProps = {
  shortcut: ShortcutInterface;
};

export const Shortcut = ({ shortcut }: ShortcutProps) => {
  function handleClick() {
    sendShortcut(shortcut.keys.map((key) => key.code)).catch((err) =>
      console.error('failed to send shortcut: ', err)
    );
  }

  return (
    <button type="button" className="button" onClick={handleClick}>
      {shortcut.keys.map((key) => key.label).join(' + ')}
    </button>
  );
};
