import { Slider } from 'antd';
import { useAtom } from 'jotai';
import { EyeOffIcon, HandIcon, MouseIcon, MousePointerIcon, PlusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Field, Segmented } from '@/components/ui/controls.tsx';
import {
  mouseModeAtom,
  mouseStyleAtom,
  scrollDirectionAtom,
  scrollIntervalAtom
} from '@/jotai/mouse.ts';
import * as storage from '@/libs/storage';

import { PanelButton } from './button.tsx';

const MAX_INTERVAL = 300;

export const MousePanel = () => {
  const { t } = useTranslation();

  const [mode, setMode] = useAtom(mouseModeAtom);
  const [style, setStyle] = useAtom(mouseStyleAtom);
  const [direction, setDirection] = useAtom(scrollDirectionAtom);
  const [interval, setInterval] = useAtom(scrollIntervalAtom);

  return (
    <PanelButton id="mouse" label={t('menu.mouse')} icon={<MouseIcon size={18} />}>
      <Field label={t('mouse.mode')}>
        <Segmented
          label={t('mouse.mode')}
          value={mode}
          options={[
            { value: 'absolute', label: t('mouse.absoluteShort') },
            { value: 'relative', label: t('mouse.relativeShort') }
          ]}
          onChange={(value) => {
            setMode(value);
            storage.setMouseMode(value);
          }}
        />
      </Field>

      <Field label={t('mouse.cursor.title')}>
        <Segmented
          label={t('mouse.cursor.title')}
          value={style}
          options={[
            {
              value: 'cursor-default',
              label: <MousePointerIcon size={16} />,
              title: t('mouse.cursor.pointer')
            },
            { value: 'cursor-grab', label: <HandIcon size={16} />, title: t('mouse.cursor.grab') },
            { value: 'cursor-cell', label: <PlusIcon size={16} />, title: t('mouse.cursor.cell') },
            { value: 'cursor-none', label: <EyeOffIcon size={16} />, title: t('mouse.cursor.hide') }
          ]}
          onChange={(value) => {
            setStyle(value);
            storage.setMouseStyle(value);
          }}
        />
      </Field>

      <Field label={t('mouse.direction')}>
        <Segmented
          label={t('mouse.direction')}
          value={direction}
          options={[
            { value: -1, label: t('mouse.scrollUp') },
            { value: 1, label: t('mouse.scrollDown') }
          ]}
          onChange={(value) => {
            setDirection(value);
            storage.setMouseScrollDirection(value);
          }}
        />
      </Field>

      <Field label={t('mouse.speed')}>
        <div className="flex items-center gap-3">
          {t('mouse.slow')}
          <Slider
            className="m-0 flex-1"
            ariaLabelForHandle={t('mouse.speed')}
            step={10}
            tooltip={{ open: false }}
            value={((MAX_INTERVAL - interval) * 100) / MAX_INTERVAL}
            onChange={(speed) => {
              const value = MAX_INTERVAL - speed * (MAX_INTERVAL / 100);
              setInterval(value);
              storage.setMouseScrollInterval(value);
            }}
          />
          {t('mouse.fast')}
        </div>
      </Field>
    </PanelButton>
  );
};
