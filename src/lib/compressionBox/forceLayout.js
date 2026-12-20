// Deterministic force layout. No randomness anywhere: nodes start on a circle
// in array order, then repel, attract along links, and settle under gravity.
export function computeLayout(nodes = [], width = 320, height = 320, iterations = 260) {
  const count = nodes.length;
  if (count === 0) return { points: [], edges: [] };

  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 3;

  const points = nodes.map((node, i) => {
    const angle = (i / count) * Math.PI * 2;
    return {
      id: node.id,
      label: node.thinker || node.title || '',
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
      vx: 0,
      vy: 0,
    };
  });

  const indexById = new Map(points.map((p, i) => [p.id, i]));
  const byThinker = new Map(nodes.map((n, i) => [n.thinker, i]));

  const edges = [];
  nodes.forEach((node, i) => {
    for (const name of node.links || []) {
      const j = byThinker.get(name);
      if (j !== undefined && j !== i) edges.push([i, j]);
    }
  });

  const area = width * height;
  const k = Math.sqrt(area / count) * 0.62;

  for (let step = 0; step < iterations; step++) {
    // Repulsion between every pair.
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const a = points[i];
        const b = points[j];
        let dx = a.x - b.x;
        let dy = a.y - b.y;
        let dist = Math.hypot(dx, dy);
        if (dist < 0.01) { dx = 0.01 * (i + 1); dy = 0.01; dist = 0.02; }
        const force = (k * k) / dist;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        a.vx += fx; a.vy += fy;
        b.vx -= fx; b.vy -= fy;
      }
    }

    // Springs along the lineage links.
    for (const [i, j] of edges) {
      const a = points[i];
      const b = points[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = Math.max(0.01, Math.hypot(dx, dy));
      const force = (dist * dist) / k;
      const fx = (dx / dist) * force * 0.35;
      const fy = (dy / dist) * force * 0.35;
      a.vx -= fx; a.vy -= fy;
      b.vx += fx; b.vy += fy;
    }

    for (const point of points) {
      // Gravity toward the centre, then damped movement, then stay on the canvas.
      point.vx += (cx - point.x) * 0.012;
      point.vy += (cy - point.y) * 0.012;
      point.vx *= 0.86;
      point.vy *= 0.86;
      point.x = Math.min(width - 34, Math.max(34, point.x + Math.max(-14, Math.min(14, point.vx))));
      point.y = Math.min(height - 26, Math.max(26, point.y + Math.max(-14, Math.min(14, point.vy))));
    }
  }

  return {
    points: points.map(p => ({ ...p, x: Number(p.x.toFixed(2)), y: Number(p.y.toFixed(2)) })),
    edges,
  };
}