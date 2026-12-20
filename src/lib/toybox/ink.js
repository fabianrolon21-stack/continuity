// ═══════════════════════════════════════════════
// TOY-BOX INK: one palette, one set of stamps.
// Cohesive like a toy shelf, not a rainbow. Never add a color outside this list.
// ═══════════════════════════════════════════════

export const INK = Object.freeze({
  void: '#150F1B',
  ink: '#1E1626',
  panel: '#2A2033',
  panelHi: '#352942',
  outline: '#0A0610',
  cream: '#FBF3E2',
  spring: '#7BDC5B',
  persimmon: '#FF7A3D',
  gold: '#FFC94A',
  cyan: '#58D3E8',
  lucky: '#E8453C',
  soft: '#B9A9C6',
});

// Reaction stamps: JP boke/tsukkomi deadpan + CN shādiāo beats.
// `jp` and `cn` are the two halves of the same joke. Keep both short.
export const STAMPS = Object.freeze({
  meh: { jp: '微妙', cn: 'Meh… fine', tone: 'soft' },
  peak: { jp: '最高!!', cn: 'Peak', tone: 'gold' },
  reflecting: { jp: '反省中', cn: 'Reflecting…', tone: 'cyan' },
  slacking: { jp: '摸鱼中', cn: 'Touching fish', tone: 'spring' },
  ohFine: { jp: '真香', cn: 'Okay this is actually good', tone: 'persimmon' },
  buffering: { jp: '大脑宕机', cn: 'Brain buffering', tone: 'lucky' },
  lockedIn: { jp: '稳住', cn: 'Locked in', tone: 'spring' },
  facepalm: { jp: 'あちゃー', cn: 'Oof', tone: 'soft' },
});

export const STAMP_TONE = Object.freeze({
  soft: { bg: '#3A2F46', fg: '#FBF3E2', edge: '#0A0610' },
  gold: { bg: '#FFC94A', fg: '#1E1626', edge: '#0A0610' },
  cyan: { bg: '#58D3E8', fg: '#0F1A1E', edge: '#0A0610' },
  spring: { bg: '#7BDC5B', fg: '#12200F', edge: '#0A0610' },
  persimmon: { bg: '#FF7A3D', fg: '#1E1626', edge: '#0A0610' },
  lucky: { bg: '#E8453C', fg: '#FBF3E2', edge: '#0A0610' },
});

// Tool-failure beat. Deadpan, in character, never a lecture about systems.
export const TOOL_FAILURE = Object.freeze({
  line: '翻译君罢工了 / Translator went on strike — we’ll wing it.',
  caption: '微妙',
  retry: 'Try again',
});

// Idle one-liners: a silly claim, then the dry correction.
export const BOKE_TSUKKOMI = Object.freeze([
  { boke: 'I have solved everything. It took four seconds.', tsukkomi: 'Four seconds is not how long anything takes.' },
  { boke: 'Today I am a very productive bison.', tsukkomi: 'You moved one pixel. To the left.' },
  { boke: 'I am running at full capacity.', tsukkomi: 'Capacity of what? A toaster?' },
  { boke: 'I have achieved inner peace.', tsukkomi: 'You sneezed. That was the peace.' },
  { boke: 'My brain is 200% charged.', tsukkomi: '大脑宕机. Reboot in progress.' },
]);

export const SLACK_LINES = Object.freeze([
  '摸鱼中 / touching fish, professionally',
  '躺平 / dramatic flop, then bounce back',
  '稳住 / locked in (allegedly)',
]);

export function stampFor(state) {
  return STAMPS[state] || STAMPS.meh;
}