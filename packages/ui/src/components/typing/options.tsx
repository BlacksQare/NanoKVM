import { Select } from 'antd'
import { useAtom } from 'jotai'
import { useTranslation } from 'react-i18next'

import { Field, Segmented } from '@/components/ui/controls.tsx'
import { layoutAtom, typingSpeedAtom } from '@/jotai/keyboard.ts'
import { CHECKED_LAYOUTS, EXPERIMENTAL_LAYOUTS } from '@/libs/keyboard/layouts.ts'
import { TYPING_SPEEDS } from '@/libs/keyboard/typing.ts'
import * as storage from '@/libs/storage'

/** How text is typed on the other computer. Shared by all dialogs that type. */
export const TypingOptions = () => {
  const { t } = useTranslation()
  const [layout, setLayout] = useAtom(layoutAtom)
  const [speed, setSpeed] = useAtom(typingSpeedAtom)

  const toOptions = (layouts: typeof CHECKED_LAYOUTS) =>
    layouts.map(({ id, name }) => ({ value: id, label: name }))

  return (
    <>
      <Field label={t('paste.layout')}>
        <Select
          aria-label={t('paste.layout')}
          showSearch={{ optionFilterProp: 'label' }}
          value={layout}
          options={[
            { label: t('paste.checked'), options: toOptions(CHECKED_LAYOUTS) },
            { label: t('paste.experimental'), options: toOptions(EXPERIMENTAL_LAYOUTS) }
          ]}
          onChange={(value) => {
            setLayout(value)
            storage.setPasteLayout(value)
          }}
        />
      </Field>

      <Field label={t('paste.speed')}>
        <Segmented
          label={t('paste.speed')}
          value={speed}
          options={[
            { value: TYPING_SPEEDS.slow, label: t('paste.slow') },
            { value: TYPING_SPEEDS.normal, label: t('paste.normal') },
            { value: TYPING_SPEEDS.fast, label: t('paste.fast') }
          ]}
          onChange={(value) => {
            setSpeed(value)
            storage.setPasteSpeed(value)
          }}
        />
      </Field>
    </>
  )
}

/** Lists what cannot be typed with the chosen layout. */
export const MissingCharacters = ({ characters }: { characters: string[] }) => {
  const { t } = useTranslation()
  if (characters.length === 0) return null

  return (
    <p role="alert" className="text-[var(--orange)]">
      {t('paste.missing')}{' '}
      <span className="font-mono break-all">{characters.slice(0, 20).join(' ')}</span>
    </p>
  )
}
