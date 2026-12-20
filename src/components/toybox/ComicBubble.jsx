import React from 'react';

// Comic panel bubble. `caption` is the tiny action note above the panel.
export default function ComicBubble({ children, mine = false, caption = null, className = '' }) {
  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'} ${className}`}>
      <div className="max-w-[82%]">
        {caption && (
          <p className="toy-font text-[10px] tracking-wide mb-1 opacity-70" style={{ color: 'var(--toy-cream)' }}>
            {caption}
          </p>
        )}
        <div className={`toy-bubble ${mine ? 'toy-bubble-user' : ''} px-4 py-3`}>
          {children}
        </div>
      </div>
    </div>
  );
}