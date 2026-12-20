import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Plug, Check, Link2Off, Loader2 } from 'lucide-react';

// Connectors: which external accounts this app can act on, and whether the
// user has chosen to use them. Linking is granted by the provider; the app
// only ever stores the user's own opt-in or opt-out.
export default function ConnectorsPanel() {
  const [state, setState] = useState({ loading: true, connectors: [], note: null });
  const [busy, setBusy] = useState(null);

  const load = async () => {
    try {
      const res = await base44.functions.invoke('connectorStatus', {});
      setState({ loading: false, connectors: res.data?.connectors || [], note: res.data?.note || null });
    } catch (e) {
      setState({ loading: false, connectors: [], note: 'Connector status is unavailable right now.' });
    }
  };

  useEffect(() => { load(); }, []);

  const setEnabled = async (connector, enabled) => {
    setBusy(connector.type);
    try {
      const me = await base44.auth.me();
      const current = Array.isArray(me?.connectors_disabled) ? me.connectors_disabled : [];
      const next = enabled
        ? current.filter(t => t !== connector.type)
        : Array.from(new Set([...current, connector.type]));
      await base44.auth.updateMe({ connectors_disabled: next });
      await load();
    } catch (e) {
      setState(prev => ({ ...prev, note: 'That change did not save. Try again in a moment.' }));
    }
    setBusy(null);
  };

  return (
    <div className="glass rounded-xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <Plug className="w-4 h-4 text-mint" />
        <h3 className="font-heading font-semibold text-sm">Connectors</h3>
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        External accounts stay disconnected until you link them. Nothing leaves this app while they are unlinked.
      </p>

      {state.loading ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Checking connections
        </div>
      ) : (
        <div className="space-y-2">
          {state.connectors.map(connector => (
            <div key={connector.type} className="flex items-center justify-between rounded-lg bg-secondary/30 px-3 py-2.5">
              <div className="min-w-0">
                <p className="text-sm truncate">{connector.label}</p>
                <p className="text-[11px] text-muted-foreground">
                  {!connector.connected
                    ? 'Not enabled for this app'
                    : connector.enabled_by_user ? 'Linked' : 'Linked, paused by you'}
                </p>
              </div>
              {connector.connected ? (
                <button
                  onClick={() => setEnabled(connector, !connector.enabled_by_user)}
                  disabled={busy === connector.type}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-secondary text-foreground disabled:opacity-40"
                >
                  {connector.enabled_by_user
                    ? <><Link2Off className="w-3 h-3" /> Unlink</>
                    : <><Check className="w-3 h-3" /> Link</>}
                </button>
              ) : (
                <span className="text-[11px] text-muted-foreground/70 shrink-0">Enable in dashboard</span>
              )}
            </div>
          ))}
        </div>
      )}

      {state.note && <p className="text-[11px] text-muted-foreground mt-3">{state.note}</p>}
    </div>
  );
}