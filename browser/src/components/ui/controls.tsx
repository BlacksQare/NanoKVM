import { ReactNode } from 'react';

type SegmentedProps<T> = {
  label: string;
  value: T;
  options: { value: T; label: ReactNode; title?: string }[];
  onChange: (value: T) => void;
};

export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange
}: SegmentedProps<T>) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          aria-label={option.title}
          title={option.title}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

type SwitchProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

/** A switch with its label on the same row. */
export const SwitchRow = ({ label, checked, onChange }: SwitchProps) => (
  <label className="flex min-h-[28px] cursor-pointer items-center justify-between gap-4">
    <span>{label}</span>
    <button
      type="button"
      role="switch"
      className="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
    />
  </label>
);

/** A control with its label above it. */
export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-1.5">
    <span className="secondary">{label}</span>
    {children}
  </div>
);
