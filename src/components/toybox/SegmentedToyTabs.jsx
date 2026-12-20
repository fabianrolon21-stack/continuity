import React from 'react';
import { motion } from 'framer-motion';
import { toyFeedback } from '@/lib/toybox/sound';

// One cute segmented toy switcher. The pill slides; it never cross-fades.
export default function SegmentedToyTabs({ tabs = [], value, onChange, className = '' }) {
  return (
    <div
      className={`relative flex items-center gap-1 p-1.5 ${className}`}
      style={{
        background: 'var(--toy-void)',
        border: '3px solid var(--toy-outline)',
        borderRadius: 999,
        boxShadow: 'inset 0 3px 6px rgba(0,0,0,0.5)',
      }}
      role="tablist"
    >
      {tabs.map(tab => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={active}
            onClick={() => { if (!active) { toyFeedback('boop'); onChange?.(tab.id); } }}
            className="relative flex-1 min-h-[44px] px-2 rounded-full toy-font text-[12px] font-bold focus-visible:outline-none"
            style={{
              color: active ? '#12200F' : 'var(--toy-ink-soft)',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            {active && (
              <motion.span
                layoutId="toy-switcher-pill"
                transition={{ type: 'spring', stiffness: 520, damping: 30 }}
                className="absolute inset-0 rounded-full"
                style={{
                  background: 'var(--toy-spring)',
                  border: '2.5px solid var(--toy-outline)',
                  boxShadow: '0 3px 0 var(--toy-outline)',
                }}
              />
            )}
            <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}