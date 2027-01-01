import { useEffect, useMemo, useRef, useState } from 'react';
import { Input, Modal, Select } from 'antd';
import { useSetAtom } from 'jotai';
import { useTranslation } from 'react-i18next';

import { Field } from '@/components/ui/controls.tsx';
import { isKeyboardEnableAtom } from '@/jotai/keyboard.ts';
import { getStrokes, guessLayout, isLayoutId, LayoutId, LAYOUTS } from '@/libs/keyboard/layouts.ts';
import type { Stroke } from '@/libs/keyboard/layouts.ts';
import { estimateTyping, typeStrokes } from '@/libs/keyboard/typing.ts';
import * as storage from '@/libs/storage';

type PasteProps = {
  initialText: string;
  onClose: () => void;
};

function getInitialLayout(): LayoutId {
  const saved = storage.getPasteLayout();
  return isLayoutId(saved) ? saved : guessLayout(navigator.languages);
}

/** Types text on the other computer, after showing what will be typed. */
export const Paste = ({ initialText, onClose }: PasteProps) => {
  const { t } = useTranslation();
  const setIsKeyboardEnable = useSetAtom(isKeyboardEnableAtom);

  const [text, setText] = useState(initialText);
  const [layout, setLayout] = useState(getInitialLayout);
  const [typed, setTyped] = useState<number | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  const abortRef = useRef<AbortController>();
  const submitRef = useRef<HTMLButtonElement>(null);

  // Keys belong to this dialog, not to the other computer
  useEffect(() => {
    setIsKeyboardEnable(false);
    return () => {
      abortRef.current?.abort();
      setIsKeyboardEnable(true);
    };
  }, [setIsKeyboardEnable]);

  const { characters, missing } = useMemo(() => {
    const toStrokes = getStrokes(layout);
    const characters: Stroke[][] = [];
    const missing = new Set<string>();

    for (const char of text.replace(/\r\n?/g, '\n').normalize('NFC')) {
      const strokes = toStrokes(char);
      if (strokes) characters.push(strokes);
      else missing.add(char);
    }
    return { characters, missing: [...missing] };
  }, [text, layout]);

  const isTyping = typed !== null;

  async function type() {
    const abort = new AbortController();
    abortRef.current = abort;
    setHasFailed(false);
    setTyped(0);

    try {
      await typeStrokes(characters, abort.signal, setTyped);
      onClose();
    } catch (err) {
      console.error('failed to type text: ', err);
      setHasFailed(true);
      setTyped(null);
    }
  }

  return (
    <Modal
      open
      width={520}
      title={t(isTyping ? 'paste.typing' : 'paste.title')}
      footer={null}
      closable={!isTyping}
      keyboard={!isTyping}
      maskClosable={!isTyping}
      afterOpenChange={(open) => open && submitRef.current?.focus()}
      onCancel={onClose}
    >
      {isTyping ? (
        <div className="flex flex-col gap-4 pt-3">
          <progress
            className="progress"
            aria-label={t('paste.typing')}
            max={characters.length}
            value={typed}
          />
          <div className="flex items-center justify-between">
            <span className="secondary tabular-nums">
              {t('paste.progress', { typed, total: characters.length })}
            </span>
            <button type="button" className="button" onClick={() => abortRef.current?.abort()}>
              {t('paste.stop')}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4 pt-3">
          <Input.TextArea
            aria-label={t('paste.text')}
            className="font-mono"
            autoSize={{ minRows: 3, maxRows: 10 }}
            placeholder={t('paste.placeholder')}
            spellCheck={false}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />

          <Field label={t('paste.layout')}>
            <Select
              aria-label={t('paste.layout')}
              value={layout}
              options={Object.entries(LAYOUTS).map(([value, { name }]) => ({ value, label: name }))}
              onChange={(value) => {
                setLayout(value as LayoutId);
                storage.setPasteLayout(value);
              }}
            />
          </Field>

          {missing.length > 0 && (
            <p role="alert" className="text-[var(--orange)]">
              {t('paste.missing')}{' '}
              <span className="break-all font-mono">{missing.slice(0, 20).join(' ')}</span>
            </p>
          )}
          {hasFailed && (
            <p role="alert" className="text-[var(--red)]">
              {t('paste.failed')}
            </p>
          )}

          <div className="flex items-center justify-between">
            <span className="secondary tabular-nums">
              {t('paste.summary', {
                total: characters.length,
                seconds: estimateTyping(characters)
              })}
            </span>
            <button
              ref={submitRef}
              type="button"
              className="button button-prominent"
              disabled={characters.length === 0}
              onClick={type}
            >
              {t(missing.length > 0 ? 'paste.typeWithout' : 'paste.type')}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
