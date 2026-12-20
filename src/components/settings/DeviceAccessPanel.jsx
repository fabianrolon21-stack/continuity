import { useState } from 'react';
import { Mic, Camera, HardDrive, Check } from 'lucide-react';
import { requestMicrophone, requestCamera, deviceAccessSummary, acknowledgeLocalStorage } from '@/lib/device/permissions';
import PermissionNotice from '@/components/device/PermissionNotice';

// Device permissions: requested only from a tap here, never on page load.
export default function DeviceAccessPanel() {
  const [summary, setSummary] = useState(() => deviceAccessSummary());
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(null);

  const ask = async (kind) => {
    setBusy(kind);
    setNotice(null);
    if (kind === 'storage') {
      const res = acknowledgeLocalStorage();
      setSummary(deviceAccessSummary());
      setNotice(res.granted
        ? 'Offline persistence confirmed on this device. Nothing leaves it.'
        : res.message);
    } else {
      const res = kind === 'microphone' ? await requestMicrophone() : await requestCamera();
      setSummary(deviceAccessSummary());
      setNotice(res.granted
        ? kind === 'microphone'
          ? 'Microphone ready for voice input.'
          : 'Camera ready for scanning and attachments.'
        : res.message);
    }
    setBusy(null);
  };

  const rows = [
    { id: 'microphone', icon: Mic, label: 'Microphone', hint: 'Voice input and audio capture. Text always keeps working.', action: 'Allow' },
    { id: 'camera', icon: Camera, label: 'Camera', hint: 'Only when you scan or attach a photo.', action: 'Allow' },
    { id: 'storage', icon: HardDrive, label: 'Local storage', hint: 'Keeps your session on this device. Backs the LOCAL badge.', action: summary.storageAcknowledged ? 'Confirmed' : 'Confirm' },
  ];

  return (
    <div className="glass rounded-xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <Mic className="w-4 h-4 text-mint" />
        <h3 className="font-heading font-semibold text-sm">Device access</h3>
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        Asked only when you tap. Denying never blocks typing or reading.
      </p>
      <div className="space-y-2">
        {rows.map(row => {
          const Icon = row.icon;
          const done = row.id === 'storage' ? summary.storageAcknowledged : false;
          return (
            <div key={row.id} className="flex items-center justify-between rounded-lg bg-secondary/30 px-3 py-2.5">
              <div className="flex items-start gap-2 min-w-0">
                <Icon className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm">{row.label}</p>
                  <p className="text-[11px] text-muted-foreground">{row.hint}</p>
                </div>
              </div>
              <button
                onClick={() => ask(row.id)}
                disabled={busy === row.id}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-secondary text-foreground disabled:opacity-40 shrink-0"
              >
                {done ? <><Check className="w-3 h-3" /> {row.action}</> : row.action}
              </button>
            </div>
          );
        })}
      </div>
      <div className="mt-3">
        <PermissionNotice message={notice} onDismiss={() => setNotice(null)} />
      </div>
    </div>
  );
}