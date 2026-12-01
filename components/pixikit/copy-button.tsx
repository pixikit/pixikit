'use client';

import { Check, Copy } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import { Button } from '@/components/ui/button';

/** Copies a value to the clipboard and says so for two seconds. */
export function CopyButton({
  value,
  label = 'Copy',
  variant = 'outline',
  size = 'sm',
  ...props
}: Omit<ComponentProps<typeof Button>, 'onClick' | 'children'> & {
  value: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      data-slot="copy-button"
      type="button"
      variant={variant}
      size={size}
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      {...props}
    >
      {copied ? <Check /> : <Copy />} {copied ? 'Copied' : label}
    </Button>
  );
}
