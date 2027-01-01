import { FormEvent, useState } from 'react'
import { Input, Modal } from 'antd'
import { useAtomValue } from 'jotai'
import { useTranslation } from 'react-i18next'

import { Field } from '@/components/ui/controls.tsx'
import { layoutAtom } from '@/jotai/keyboard.ts'
import { toStrokes } from '@/libs/keyboard/layouts.ts'

import { MissingCharacters, TypingOptions } from './options.tsx'
import { useTyping } from './use-typing.ts'

/** Types a user name and password, which a password manager can fill in here. Nothing is saved. */
export const SignIn = ({ onClose }: { onClose: () => void }) => {
  const { t } = useTranslation()
  const { typed, hasFailed, type } = useTyping()

  const layout = useAtomValue(layoutAtom)
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')

  const isTyping = typed !== null
  // A wrong password can lock the account, so nothing is typed unless all of it can be
  const { missing } = toStrokes(name + password, layout)

  async function submit(event: FormEvent) {
    event.preventDefault()
    const text = `${name ? `${name}\t` : ''}${password}\n`
    if (await type(toStrokes(text, layout).characters)) onClose()
  }

  return (
    <Modal
      open
      width={420}
      title={t('signIn.title')}
      footer={null}
      closable={!isTyping}
      keyboard={!isTyping}
      mask={{ closable: false }}
      onCancel={onClose}
    >
      <form className="flex flex-col gap-4 pt-3" onSubmit={submit}>
        <p className="secondary">{t('signIn.description')}</p>

        <Field label={t('signIn.name')}>
          <Input
            aria-label={t('signIn.name')}
            autoComplete="username"
            disabled={isTyping}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field label={t('signIn.password')}>
          <Input.Password
            aria-label={t('signIn.password')}
            autoComplete="current-password"
            autoFocus
            disabled={isTyping}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>

        <TypingOptions />
        <MissingCharacters characters={missing} />
        {hasFailed && (
          <p role="alert" className="text-[var(--red)]">
            {t('paste.failed')}
          </p>
        )}

        <button
          type="submit"
          className="button button-prominent self-end"
          disabled={isTyping || !password || missing.length > 0}
        >
          {t(isTyping ? 'paste.typing' : 'signIn.submit')}
        </button>
      </form>
    </Modal>
  )
}
