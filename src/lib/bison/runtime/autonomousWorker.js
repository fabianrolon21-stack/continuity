import {inBubble} from '@/lib/containment';
import {readCached} from '../privacy/firewallPolicy';
import { runNextTask } from '../tasks/taskManager';
import { status as resourceStatus } from '../sustainability/resourceSteward';

let timer;
async function cycle() {
  if(inBubble())return;
  if (document.hidden || !navigator.onLine || readCached().lockdown) return;
  const level = resourceStatus().level?.id;
  if (['PAUSE_NONESSENTIAL', 'REDUCED_NETWORK', 'MINIMAL'].includes(level)) return;
  try{if(await runNextTask())window.dispatchEvent(new Event('continuity:task'))}catch{/* Still queued. Retry on next visible cycle. */}
}
export function startAutonomousWorker() {
  if (timer || typeof window === 'undefined') return;
  timer = setInterval(cycle, 120000);
}
export function stopAutonomousWorker() { clearInterval(timer); timer = null; }
startAutonomousWorker();