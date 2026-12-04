import React from 'react';
import { Link } from 'react-router-dom';

export default function LatestCheckinCard({ checkin }) {
  if (!checkin) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-ink-dim">No check-in yet.</p>
        <Link
          to="/checkin"
          className="inline-flex items-center px-3 py-2 rounded-pill border border-hairline text-[11px] font-medium text-mint no-tap-highlight"
        >
          Start today's check-in
        </Link>
      </div>
    );
  }

  const rows = [
    ['Mood', `${checkin.mood}/10`],
    ['Energy', `${checkin.energy}/10`],
    ['Sleep', checkin.sleep_hours ? `${checkin.sleep_hours}h` : '—'],
    ['Steps', checkin.steps || '—'],
  ];

  return (
    <div>
      <dl className="space-y-1.5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between">
            <dt className="text-[11px] text-ink-mute">{label}</dt>
            <dd className="text-[12px] font-medium text-ink tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Link
        to="/checkin"
        className="inline-flex items-center mt-3 text-[11px] text-ink-dim hover:text-mint no-tap-highlight"
      >
        View all
      </Link>
    </div>
  );
}