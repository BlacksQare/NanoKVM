import { useMemo, useState } from 'react'
import { Input, Modal } from 'antd'
import { useAtomValue } from 'jotai'
import { useTranslation } from 'react-i18next'

import { layoutAtom } from '@/jotai/keyboard.ts'
import { toStrokes } from '@/libs/keyboard/layouts.ts'
import { estimateTyping } from '@/libs/keyboard/typing.ts'

import { MissingCharacters, TypingOptions } from './options.tsx'
import { useTyping } from './use-typing.ts'

type PasteProps = {
  initialText: string
  onClose: () => void
}

/** Types text on the other computer, after showing what will be typed. */
export const Paste = ({ initialText, onClose }: PasteProps) => {
  const { t } = useTranslation()
  const { typed, speed, hasFailed, type, stop } = useTyping()

  const layout = useAtomValue(layoutAtom)
  const [text, setText] = useState(initialText)

  const { characters, missing } = useMemo(() => toStrokes(text, layout), [text, layout])
  const isTyping = typed !== null

  async function submit() {
    if (await type(characters)) onClose()
  }

  return (
    <Modal
      open
      width={520}
      title={t(isTyping ? 'paste.typing' : 'paste.title')}
      footer={null}
      closable={!isTyping}
      keyboard={!isTyping}
      mask={{ closable: !isTyping }}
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
            <button type="button" className="button" onClick={stop}>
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

          <TypingOptions />
          <MissingCharacters characters={missing} />
          {hasFailed && (
            <p role="alert" className="text-[var(--red)]">
              {t('paste.failed')}
            </p>
          )}

          <div className="flex items-center justify-between">
            <span className="secondary tabular-nums">
              {t('paste.summary', {
                total: characters.length,
                seconds: estimateTyping(characters, speed)
              })}
            </span>
            <button
              autoFocus
              type="button"
              className="button button-prominent"
              disabled={characters.length === 0}
              onClick={submit}
            >
              {t(missing.length > 0 ? 'paste.typeWithout' : 'paste.type')}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
