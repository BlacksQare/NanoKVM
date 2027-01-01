import { useEffect, useRef, useState } from 'react';
import { Divider, Input, InputRef, Modal } from 'antd';
import { useSetAtom } from 'jotai';
import { KeyboardIcon, Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Kbd, KbdGroup } from '@/components/ui/kbd.tsx';
import { ScrollArea } from '@/components/ui/scroll-area.tsx';
import { isKeyboardEnableAtom } from '@/jotai/keyboard.ts';
import { toggleFullscreen } from '@/libs/browser/fullscreen.ts';
import { isModifier } from '@/libs/keyboard/keymap.ts';

import { KeyInfo, Shortcut } from './types.ts';

const MAX_KEYS = 6;

const SpecialKeyMap: Record<string, string> = {
  Space: 'Space',
  Backspace: '⌫',
  Enter: '↵',
  Tab: 'Tab',
  CapsLock: 'Caps',
  Escape: 'Esc',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Delete: 'Del',
  Insert: 'Ins',
  Home: 'Home',
  End: 'End',
  PageUp: 'PgUp',
  PageDown: 'PgDn'
};

const PunctuationMap: Record<string, string> = {
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: ';',
  Quote: "'",
  Backquote: '`',
  Comma: ',',
  Period: '.',
  Slash: '/'
};

interface RecorderProps {
  shortcuts: Shortcut[];
  addShortcut: (shortcut: Shortcut) => void;
  delShortcut: (index: number) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Recorder = ({
  shortcuts,
  addShortcut,
  delShortcut,
  isOpen,
  onClose
}: RecorderProps) => {
  const { t } = useTranslation();
  const setIsKeyboardEnable = useSetAtom(isKeyboardEnableAtom);

  const [isFocused, setIsFocused] = useState(false);
  const [shortcutLabel, setShortcutLabel] = useState('');

  const inputRef = useRef<InputRef | null>(null);
  const recordedKeysRef = useRef<KeyInfo[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setIsKeyboardEnable(false);

    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    return () => {
      clearTimeout(timer);
      setIsKeyboardEnable(true);
    };
  }, [isOpen, setIsKeyboardEnable]);

  useEffect(() => {
    if (!isFocused) return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      event.preventDefault();
      event.stopPropagation();

      const { key, code } = event;

      const isRecorded = recordedKeysRef.current.some((k) => k.code === code);
      if (isRecorded) return;

      if (recordedKeysRef.current.length >= MAX_KEYS) return;

      const keyInfo: KeyInfo = {
        code: code,
        label: formatKeyDisplay(key, code)
      };

      setShortcutLabel((prev) => (prev ? `${prev} + ${keyInfo.label}` : keyInfo.label));
      recordedKeysRef.current.push(keyInfo);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFocused]);

  const formatKeyDisplay = (key: string, code: string): string => {
    if (isModifier(code)) {
      if (code.startsWith('Control')) {
        return 'Ctrl';
      }
      if (code.startsWith('Shift')) {
        return 'Shift';
      }
      if (code.startsWith('Alt')) {
        return 'Alt';
      }
      if (code.startsWith('Meta')) {
        return 'Win';
      }
    }

    if (code.startsWith('Digit')) {
      return code.replace('Digit', '');
    }
    if (code.startsWith('Key')) {
      return code.replace('Key', '');
    }
    if (code.startsWith('Numpad')) {
      const numpadKey = code.replace('Numpad', '');
      return `Num${numpadKey}`;
    }
    if (code.startsWith('F') && /^F\d+$/.test(code)) {
      return code; // F1, F2, etc.
    }

    if (SpecialKeyMap[code]) {
      return SpecialKeyMap[code];
    }
    if (PunctuationMap[code]) {
      return PunctuationMap[code];
    }

    return key.toUpperCase();
  };

  function saveShortcut() {
    if (recordedKeysRef.current.length > 0) {
      addShortcut({ keys: recordedKeysRef.current });
    }

    clearShortcut();
  }

  function clearShortcut() {
    setShortcutLabel('');
    recordedKeysRef.current = [];
  }

  function closeModal() {
    clearShortcut();
    onClose();
  }

  return (
    <>
      <Modal
        width={500}
        title={t('keyboard.shortcut.title')}
        keyboard={false}
        footer={null}
        open={isOpen}
        onCancel={closeModal}
      >
        <div>
          <span className="secondary">{t('keyboard.shortcut.captureTips')}</span>
          <a className="pl-1 text-white underline" onClick={toggleFullscreen}>
            {t('keyboard.shortcut.enterFullScreen')}
          </a>
        </div>

        <div className="flex items-center gap-2 py-5">
          <Input
            ref={inputRef}
            placeholder={t('keyboard.shortcut.capture')}
            prefix={<KeyboardIcon size={16} className="text-neutral-500" />}
            value={shortcutLabel}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          />

          <button type="button" className="button" onClick={clearShortcut}>
            {t('keyboard.shortcut.clear')}
          </button>
        </div>

        <div className="flex w-full justify-end">
          <button type="button" className="button button-prominent" onClick={saveShortcut}>
            {t('keyboard.shortcut.save')}
          </button>
        </div>

        {shortcuts.length > 0 && (
          <>
            <Divider />

            <ScrollArea className="[&>[data-radix-scroll-area-viewport]]:max-h-[300px]">
              {shortcuts.map((shortcut, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded p-2 hover:bg-neutral-700/50"
                >
                  <div className="flex items-center space-x-1">
                    {shortcut.keys.map((key, index) => (
                      <KbdGroup key={index}>
                        <Kbd>{key.label}</Kbd>
                      </KbdGroup>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="flex size-7 items-center justify-center rounded-full hover:bg-[var(--fill)]"
                    aria-label={t('keyboard.shortcut.delete')}
                    title={t('keyboard.shortcut.delete')}
                    onClick={() => delShortcut(index)}
                  >
                    <Trash2Icon size={16} />
                  </button>
                </div>
              ))}
            </ScrollArea>
          </>
        )}
      </Modal>
    </>
  );
};
