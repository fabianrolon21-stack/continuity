// ═══════════════════════════════════════════════
// DEVICE PERMISSION LAYER
// Every request runs inside a user gesture. Nothing is requested on page load.
// A denial is never fatal: the caller shows an inline note and keeps text working.
// ═══════════════════════════════════════════════

export const PERMISSION_STATE = Object.freeze({
  GRANTED: 'granted',
  DENIED: 'denied',
  UNSUPPORTED: 'unsupported',
  ERROR: 'error',
});

const HINTS = {
  microphone: 'Enable the microphone in your browser settings (the lock icon in the address bar), then try again. You can keep typing in the meantime.',
  camera: 'Enable camera access in your browser settings (the lock icon in the address bar), then try again. Attachments stay optional.',
  storage: 'Your browser is blocking local storage. Allow site data for this app in your browser settings — until then, session-only notes may not persist.',
};

export function permissionHint(kind) {
  return HINTS[kind] || 'You can change this later in your browser settings.';
}

function result(kind, state, extra = {}) {
  return {
    kind,
    state,
    granted: state === PERMISSION_STATE.GRANTED,
    message: state === PERMISSION_STATE.GRANTED ? null : permissionHint(kind),
    ...extra,
  };
}

// ── Microphone: voice input and audio capture ──
export async function requestMicrophone() {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return result('microphone', PERMISSION_STATE.UNSUPPORTED);
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    // Release the device immediately: we only needed the grant, not the stream.
    stream.getTracks().forEach(t => t.stop());
    return result('microphone', PERMISSION_STATE.GRANTED);
  } catch (err) {
    const denied = err?.name === 'NotAllowedError' || err?.name === 'SecurityError';
    return result('microphone', denied ? PERMISSION_STATE.DENIED : PERMISSION_STATE.ERROR);
  }
}

// ── Camera: only when the user asks to scan or attach a photo ──
export async function requestCamera() {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return result('camera', PERMISSION_STATE.UNSUPPORTED);
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    stream.getTracks().forEach(t => t.stop());
    return result('camera', PERMISSION_STATE.GRANTED);
  } catch (err) {
    const denied = err?.name === 'NotAllowedError' || err?.name === 'SecurityError';
    return result('camera', denied ? PERMISSION_STATE.DENIED : PERMISSION_STATE.ERROR);
  }
}

// ── Local storage: the confirmation behind "LOCAL — Nothing leaves your device" ──
const STORAGE_ACK_KEY = 'bison.device.localAck.v1';

export function localStorageState() {
  if (typeof localStorage === 'undefined') return PERMISSION_STATE.UNSUPPORTED;
  try {
    const probe = '__bison_probe__';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    return PERMISSION_STATE.GRANTED;
  } catch (e) {
    return PERMISSION_STATE.DENIED;
  }
}

export function isLocalStorageAcknowledged() {
  if (localStorageState() !== PERMISSION_STATE.GRANTED) return false;
  try {
    return localStorage.getItem(STORAGE_ACK_KEY) === 'true';
  } catch (e) {
    return false;
  }
}

export function acknowledgeLocalStorage() {
  const state = localStorageState();
  if (state !== PERMISSION_STATE.GRANTED) return result('storage', state);
  try {
    localStorage.setItem(STORAGE_ACK_KEY, 'true');
  } catch (e) {}
  return result('storage', PERMISSION_STATE.GRANTED);
}

// One call for the Settings panel: what this device allows, right now.
export function deviceAccessSummary() {
  return {
    microphone: typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
      ? 'requestable'
      : PERMISSION_STATE.UNSUPPORTED,
    camera: typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
      ? 'requestable'
      : PERMISSION_STATE.UNSUPPORTED,
    storage: localStorageState(),
    storageAcknowledged: isLocalStorageAcknowledged(),
  };
}