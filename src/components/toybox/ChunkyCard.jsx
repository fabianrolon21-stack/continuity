import React from 'react';

// A chunky inked card with a real bottom lip. Everything on the surface
// uses this instead of a thin gray bordered box.
export default function ChunkyCard({ children, className = '', tone = 'panel', tilt = 0, pressable = false, as: Tag = 'section', ...rest }) {
  return (
    <Tag
      className={`toy-card ${tone === 'hi' ? 'toy-card-hi' : ''} ${pressable ? 'toy-press' : ''} ${className}`}
      style={{ transform: tilt ? `rotate(${tilt}deg)` : undefined }}
      {...rest}
    >
      {children}
    </Tag>
  );
}