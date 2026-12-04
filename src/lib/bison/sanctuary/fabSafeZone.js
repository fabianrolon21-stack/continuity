// ═══════════════════════════════════════════════
// FLOATING ACTION SAFE ZONE (Package 37, System 4)
// A contract between floating actions and the bottom navigation. No FAB may
// render inside the nav band or over the content text band.
//
// Manual fallback first: if the editor exposes a Hide Floating Action Button /
// Audio toggle, prefer it — computeFabOffset returns { hidden: true } and the
// FAB is not rendered at all. The safe-zone math is the fallback, not the
// preference.
// ═══════════════════════════════════════════════

export const SAFE_ZONE = Object.freeze({
  navBand: 'var(--nav-height)',
  fabGap: 'var(--space-3)',
  contentGutter: 'var(--space-4)',
  minTapTarget: '44px',
});

export function computeFabOffset(viewport = {}) {
  if (viewport.hidden) return { hidden: true };
  return {
    bottom: `calc(${SAFE_ZONE.navBand} + ${SAFE_ZONE.fabGap})`,
    right: SAFE_ZONE.contentGutter,
    minTapTarget: SAFE_ZONE.minTapTarget,
  };
}

// Rects use the browser's coordinate space (top-left origin).
export function assertFabCompliant(elementRect, navRect, contentRect) {
  if (!elementRect || !navRect) {
    return { ok: false, reason: 'missing geometry — the FAB cannot be verified' };
  }

  if (elementRect.bottom > navRect.top) {
    return { ok: false, reason: 'FAB overlaps the navigation band' };
  }

  if (contentRect && intersects(elementRect, contentRect)) {
    return { ok: false, reason: 'FAB overlaps the content text band' };
  }

  const width = elementRect.width ?? (elementRect.right - elementRect.left);
  const height = elementRect.height ?? (elementRect.bottom - elementRect.top);
  if (Math.min(width, height) < 44) {
    return { ok: false, reason: 'FAB tap target is under 44px' };
  }

  return { ok: true, reason: 'clear of nav and content' };
}

function intersects(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}