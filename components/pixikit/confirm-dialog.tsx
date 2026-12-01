'use client';

import type { ReactNode } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Spinner } from '@/components/ui/spinner';

/**
 * Asks before something destructive: the trigger opens it, the action
 * confirms. Opened from a menu entry instead, leave `trigger` out and control
 * it with `open` and `onOpenChange`.
 *
 * By default it closes as soon as the action is chosen. Pass `busy` (a
 * mutation's `isPending`) to keep it open and busy while the action runs; the
 * caller then closes it through `open` when the action has finished.
 */
export function ConfirmDialog({
  trigger,
  title,
  description,
  action,
  onConfirm,
  dismiss = 'Cancel',
  destructive = true,
  busy,
  open,
  onOpenChange,
}: {
  trigger?: ReactNode;
  title: ReactNode;
  description: ReactNode;
  /** The button's label: a verb and the thing, "Delete user". */
  action: ReactNode;
  onConfirm: () => void;
  /** The way out, when "Cancel" would read as the action itself. */
  dismiss?: ReactNode;
  destructive?: boolean;
  busy?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const staysOpen = busy !== undefined;
  return (
    <AlertDialog open={open} onOpenChange={(next) => !busy && onOpenChange?.(next)}>
      {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
      <AlertDialogContent data-slot="confirm-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>{dismiss}</AlertDialogCancel>
          <AlertDialogAction
            variant={destructive ? 'destructive' : 'default'}
            disabled={busy}
            onClick={(event) => {
              // With `busy`, the caller closes it when the action has finished.
              if (staysOpen) event.preventDefault();
              onConfirm();
            }}
          >
            {busy && <Spinner />}
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
