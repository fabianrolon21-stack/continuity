// ═══════════════════════════════════════════════
// 2083 VISUAL SYSTEM (Package 37, System 5)
// Quiet futurism: deep void, low-chroma bioluminescent accents, precise radii,
// zero decorative noise. No chrome, no glass, no watermark, no gradient soup.
//
// These values are mirrored as CSS custom properties in src/index.css. This
// module is the source of truth; the stylesheet consumes it.
// ═══════════════════════════════════════════════

export const TOKENS = Object.freeze({
  color: Object.freeze({
    bg_void: '#070A0C',
    bg_surface: '#0E1417',
    bg_surface_alt: '#121A1E',
    border_hairline: '#1C262B',
    accent_green: '#5FE3A1',
    accent_gold: '#E3C46B',
    text_primary: '#E8F0F2',
    text_secondary: '#8B9AA0',
    text_muted: '#4E5C62',
    danger: '#E36B6B',
  }),
  radius: Object.freeze({ card: '18px', pill: '999px', input: '14px' }),
  space: Object.freeze({ 1: '4px', 2: '8px', 3: '12px', 4: '16px', 5: '24px', 6: '32px' }),
  elevation: Object.freeze({ card: '0 1px 0 #1C262B inset, 0 8px 24px rgba(0,0,0,0.35)' }),
  motion: Object.freeze({
    duration_fast: '140ms',
    duration_base: '220ms',
    easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  }),
});

const ALLOWED_RADII = new Set(Object.values(TOKENS.radius));

// Returns violations for: watermark present, blur filter present, radius
// mismatch, or more than one filled accent on a single view.
export function assertVisualCompliance(node) {
  const violations = [];
  if (!node || typeof node.querySelectorAll !== 'function') return violations;

  if (node.querySelector('[data-watermark]')) {
    violations.push('decorative watermark present');
  }

  const fills = new Set();
  Array.from(node.querySelectorAll('[data-accent-fill]')).forEach(el => {
    fills.add(el.getAttribute('data-accent-fill'));
  });
  if (fills.size > 1) violations.push('more than one filled accent on this view');

  Array.from(node.querySelectorAll('*')).forEach(el => {
    if (typeof window === 'undefined' || !window.getComputedStyle) return;
    const style = window.getComputedStyle(el);
    if (style.backdropFilter && style.backdropFilter !== 'none') {
      violations.push('backdrop-blur present');
    }
    if (el.hasAttribute('data-radius') && style.borderRadius && !ALLOWED_RADII.has(style.borderRadius)) {
      violations.push(`radius mismatch: ${style.borderRadius}`);
    }
  });

  return Array.from(new Set(violations));
}

export function buildVisualContextString() {
  return `[VISUAL SYSTEM — 2083 QUIET FUTURISM]
Surface: solid void background. No watermark, no backdrop blur, no gradients.
Radii: card ${TOKENS.radius.card}, pill ${TOKENS.radius.pill}, input ${TOKENS.radius.input}. One radius per role.
Accent budget: at most one filled accent per view (${TOKENS.color.accent_green} or ${TOKENS.color.accent_gold}); the other may appear as line or text only.
Motion: fade plus a translate of 6px or less, ${TOKENS.motion.duration_fast} to ${TOKENS.motion.duration_base}, no bounce.
[/VISUAL SYSTEM]\n\n`;
}