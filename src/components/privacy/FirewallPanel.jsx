import {useState} from 'react'
import {ShieldAlert} from 'lucide-react'
import {engageLockdown,liftLockdown} from '@/lib/bison/privacy/firewallPolicy'
import {Firewall} from '@/components/shell/GameHud'
import {usePolicy} from '@/components/spine/Widgets'

export default function FirewallPanel(){
  const {p}=usePolicy(),locked=p.lockdown
  const [confirming,setConfirming]=useState(false)
  const [message,show]=useState('')
  const change=async fn=>{
    const state=await fn()
    show(state.saveFailed?'Account save failed. The local lock remains in place. Try again when connected.':'Privacy settings saved.')
    setConfirming(false)
  }
  return <div className="space-y-4">
    <div className="b-lab"><article><Firewall compact/></article></div>
      <div className="glass rounded-xl p-5 border" style={{ borderColor: 'hsl(0 70% 50% / 0.3)' }}>
        <div className="flex items-center gap-2 mb-2">
          <ShieldAlert className="w-4 h-4 text-destructive" />
          <h3 className="font-heading font-semibold text-sm">Emergency Lockdown</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-4">
          Closes optional channels and pauses queued writes. Sign-in and saving the lock still use your account.
        </p>
        {message&&<p role="status">{message}</p>}
        {locked ? (
          <button
            onClick={() => change(liftLockdown)}
            className="w-full py-2.5 rounded-lg bg-secondary text-sm font-medium"
          >
            Lift Lockdown
          </button>
        ) : confirming ? (
          <div className="flex gap-2">
            <button
              onClick={() => change(engageLockdown)}
              className="flex-1 py-2.5 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium"
            >
              Confirm Lockdown
            </button>
            <button onClick={() => setConfirming(false)} className="px-4 py-2.5 rounded-lg bg-secondary text-sm">Cancel</button>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="w-full py-2.5 rounded-lg border border-destructive/40 text-destructive text-sm font-medium"
          >
            Engage Lockdown
          </button>
        )}
      </div>
    </div>
}