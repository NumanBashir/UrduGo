"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";

type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
};

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="urdugo-dialog-title"
      aria-describedby={description ? "urdugo-dialog-description" : undefined}
      onCancel={() => onOpenChange(false)}
      onClose={() => onOpenChange(false)}
      className="rounded-dialog text-foreground backdrop:bg-brand-950/75 m-auto w-[min(32rem,calc(100%-2rem))] max-w-none border-0 bg-transparent p-0 backdrop:backdrop-blur-sm"
    >
      <div className="bg-surface shadow-overlay rounded-dialog border-border grid gap-5 border p-5 sm:p-6">
        <header className="flex items-start justify-between gap-4">
          <div className="grid gap-1">
            <h2 id="urdugo-dialog-title" className="text-heading">
              {title}
            </h2>
            {description ? (
              <p
                id="urdugo-dialog-description"
                className="text-body text-muted"
              >
                {description}
              </p>
            ) : null}
          </div>
          <IconButton label="Close dialog" onClick={() => onOpenChange(false)}>
            <Icon name="close" />
          </IconButton>
        </header>
        {children}
      </div>
    </dialog>
  );
}
