import React from 'react';
import { Info } from 'lucide-react';

// Inline, non-blocking. The surrounding feature keeps working without it.
export default function PermissionNotice({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 rounded-input border border-hairline bg-surface-alt px-3 py-2">
      <Info className="w-3.5 h-3.5 text-gold-2083 mt-0.5 shrink-0" />
      <p className="text-[11px] leading-relaxed text-ink-dim flex-1">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-[11px] text-ink-mute hover:text-ink shrink-0"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}