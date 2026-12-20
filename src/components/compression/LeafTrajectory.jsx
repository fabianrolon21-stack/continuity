const WIDTH = 320;
const HEIGHT = 150;
const PAD = 10;

export default function LeafTrajectory({ data }) {
  if (!data?.trajectory?.length) return null;

  const twin = data.twin_trajectory || [];
  const all = [...data.trajectory, ...twin];
  const xs = all.map(p => p.x);
  const ys = all.map(p => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(0.0001, maxX - minX);
  const spanY = Math.max(0.0001, maxY - minY);

  const sx = v => PAD + ((v - minX) / spanX) * (WIDTH - PAD * 2);
  const sy = v => PAD + ((v - minY) / spanY) * (HEIGHT - PAD * 2);
  const path = points => points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`)
    .join(' ');

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full h-auto rounded-card bg-surface-alt border border-hairline">
      <path d={path(twin)} fill="none" stroke="var(--gold-2083)" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
      <path d={path(data.trajectory)} fill="none" stroke="var(--mint)" strokeWidth="1.4" />
      <circle cx={sx(data.trajectory[0].x)} cy={sy(data.trajectory[0].y)} r="2.5" fill="var(--mint)" />
      <circle cx={sx(data.trajectory[data.trajectory.length - 1].x)} cy={sy(data.trajectory[data.trajectory.length - 1].y)} r="2.5" fill="var(--ink)" />
    </svg>
  );
}