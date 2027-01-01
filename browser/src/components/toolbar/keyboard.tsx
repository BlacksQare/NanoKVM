import { useState } from 'react';
import { useSetAtom } from 'jotai';
import { ClipboardIcon, KeyboardIcon, PlusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Field } from '@/components/ui/controls.tsx';
import { isKeyboardOpenAtom } from '@/jotai/keyboard.ts';
import { openPanelAtom } from '@/jotai/toolbar.ts';
import { getBrowser } from '@/libs/browser';
import { canCaptureSystemKeys } from '@/libs/browser/fullscreen.ts';
import * as storage from '@/libs/storage';

import { PanelButton } from './button.tsx';
import { Paste } from './paste.tsx';
import { Recorder } from './shortcuts/recorder.tsx';
import { Shortcut } from './shortcuts/shortcut.tsx';
import type { Shortcut as ShortcutInterface } from './shortcuts/types.ts';

const DEFAULT_SHORTCUTS: ShortcutInterface[] = [
  {
    keys: [
      { code: 'MetaLeft', label: 'Win' },
      { code: 'Tab', label: 'Tab' }
    ]
  },
  {
    keys: [
      { code: 'ControlLeft', label: 'Ctrl' },
      { code: 'AltLeft', label: 'Alt' },
      { code: 'Delete', label: 'Del' }
    ]
  }
];

export const KeyboardPanel = () => {
  const { t } = useTranslation();

  const setIsKeyboardOpen = useSetAtom(isKeyboardOpenAtom);
  const setOpenPanel = useSetAtom(openPanelAtom);

  // The text to paste, or null while the dialog is closed
  const [pasteText, setPasteText] = useState<string | null>(null);
  const [isRecorderOpen, setIsRecorderOpen] = useState(false);
  const [custom, setCustom] = useState<ShortcutInterface[]>(() =>
    JSON.parse(storage.getShortcuts() ?? '[]')
  );

  function save(shortcuts: ShortcutInterface[]) {
    setCustom(shortcuts);
    storage.setShortcuts(JSON.stringify(shortcuts));
  }

  async function openPaste() {
    // Without access to the clipboard, the text can be entered in the dialog
    const text = await navigator.clipboard.readText().catch(() => '');
    setPasteText(text);
    setOpenPanel(null);
  }

  function toggleVirtualKeyboard() {
    setIsKeyboardOpen((isOpen) => !isOpen);
    setOpenPanel(null);
  }

  function openRecorder() {
    setIsRecorderOpen(true);
    setOpenPanel(null);
  }

  return (
    <>
      <PanelButton id="keyboard" label={t('menu.keyboard')} icon={<KeyboardIcon size={18} />}>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="button" onClick={openPaste}>
            <ClipboardIcon size={16} />
            {t('keyboard.paste')}
          </button>
          <button type="button" className="button" onClick={toggleVirtualKeyboard}>
            <KeyboardIcon size={16} />
            {t('keyboard.onScreen')}
          </button>
        </div>

        <Field label={t('keyboard.shortcut.title')}>
          <div className="flex max-h-[240px] flex-wrap gap-2 overflow-y-auto">
            {[...custom, ...DEFAULT_SHORTCUTS].map((shortcut, index) => (
              <Shortcut key={index} shortcut={shortcut} />
            ))}
            <button type="button" className="button" onClick={openRecorder}>
              <PlusIcon size={16} />
              {t('keyboard.shortcut.custom')}
            </button>
          </div>
        </Field>

        {!canCaptureSystemKeys() && (
          <p className="secondary">
            {t(getBrowser().name === 'Brave' ? 'keyboard.shields' : 'keyboard.noSystemKeys')}
          </p>
        )}
      </PanelButton>

      {/* Outside of the panel, which closes as soon as something else is clicked */}
      {pasteText !== null && <Paste initialText={pasteText} onClose={() => setPasteText(null)} />}
      <Recorder
        shortcuts={custom}
        addShortcut={(shortcut) => save([...custom, shortcut])}
        delShortcut={(index) => save(custom.filter((_, i) => i !== index))}
        isOpen={isRecorderOpen}
        onClose={() => setIsRecorderOpen(false)}
      />
    </>
  );
};
