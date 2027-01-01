import { ButtonHTMLAttributes, forwardRef, ReactNode } from 'react';
import { Popover } from 'antd';
import { useAtom } from 'jotai';
import { CircleAlertIcon } from 'lucide-react';

import { openPanelAtom, PanelId } from '@/jotai/toolbar.ts';

type ToolbarButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  hasProblem?: boolean;
};

export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  ({ label, hasProblem, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className="toolbar-button"
    >
      {children}
      {hasProblem && (
        <span className="toolbar-badge">
          <CircleAlertIcon size={12} strokeWidth={3} />
        </span>
      )}
    </button>
  )
);
ToolbarButton.displayName = 'ToolbarButton';

type PanelButtonProps = {
  id: PanelId;
  label: string;
  icon: ReactNode;
  hasProblem?: boolean;
  onBeforeOpen?: () => Promise<boolean>;
  children: ReactNode;
};

/** A toolbar button that opens a panel with settings. */
export const PanelButton = ({
  id,
  label,
  icon,
  hasProblem,
  onBeforeOpen,
  children
}: PanelButtonProps) => {
  const [openPanel, setOpenPanel] = useAtom(openPanelAtom);
  const isOpen = openPanel === id;

  async function handleOpenChange(open: boolean) {
    if (open && onBeforeOpen && !(await onBeforeOpen())) return;
    // When another panel is opened, it may have been set already
    setOpenPanel((current) => (open ? id : current === id ? null : current));
  }

  return (
    <Popover
      content={
        <div className="flex w-[300px] flex-col gap-4" role="group" aria-label={label}>
          <h2 className="text-[15px] font-semibold">{label}</h2>
          {children}
        </div>
      }
      rootClassName="glass-popover"
      placement="bottom"
      trigger="click"
      arrow={false}
      align={{ offset: [0, 12] }}
      open={isOpen}
      onOpenChange={handleOpenChange}
      destroyOnHidden
    >
      <ToolbarButton label={label} hasProblem={hasProblem} aria-expanded={isOpen}>
        {icon}
      </ToolbarButton>
    </Popover>
  );
};
