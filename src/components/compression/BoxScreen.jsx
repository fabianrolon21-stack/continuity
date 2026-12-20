import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Panel from './Panel';
import CompressibilityMeter from './CompressibilityMeter';
import LeafTrajectory from './LeafTrajectory';
import { Loader2, Play } from 'lucide-react';

const TYPES = [
  { id: 'prng', label: 'Quick Pick', hint: 'deterministic PRNG' },
  { id: 'chaotic', label: 'Falling leaf', hint: 'chaotic, still deterministic' },
];

export default function BoxScreen({ run, setRun }) {
  const [type, setType] = useState('prng');
  const [seed, setSeed] = useState('quick-pick-1');
  const [combospace, setCombospace] = useState(1000000);
  const [length, setLength] = useState(200);
  const [steps, setSteps] = useState(160);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [meter, setMeter] = useState(null);
  const [leaf, setLeaf] = useState(null);
  const [processId, setProcessId] = useState(null);

  const runProcess = async () => {
    setBusy(true);
    setError(null);
    try {
      let outputs = [];
      let leafData = null;
      let processName = '';

      if (type === 'prng') {
        const res = await base44.functions.invoke('generatePrngSequence', {
          seed,
          combospace_size: Number(combospace),
          length: Number(length),
        });
        outputs = res.data.outputs;
        processName = `Quick Pick · seed ${seed}`;
      } else {
        const res = await base44.functions.invoke('simulateLeafFall', {
          steps: Number(steps),
          initial_conditions: { x: 0, y: 0, vx: 0.9, vy: 0, wind: 0.02 },
        });
        leafData = res.data;
        outputs = leafData.trajectory.map(p => Number(p.x.toFixed(3)));
        processName = 'Falling leaf · logistic-map sway';
      }

      let pid = processId;
      if (!pid) {
        const process = await base44.entities.Process.create({
          name: processName,
          type,
          seed: type === 'prng' ? seed : '',
          combospace_size: type === 'prng' ? Number(combospace) : 0,
          parameter_json: { length: Number(length), steps: Number(steps) },
        });
        pid = process.id;
        setProcessId(pid);
      }

      const sequence = await base44.entities.Sequence.create({
        process_id: pid,
        process_name: processName,
        outputs,
        length: outputs.length,
        trajectory: leafData?.trajectory || [],
        divergence: leafData?.divergence ?? null,
        generated_at: new Date().toISOString(),
      });

      const meterRes = await base44.functions.invoke('computeCompressibility', { outputs });
      setMeter(meterRes.data);
      setLeaf(leafData);
      setRun({ outputs, sequenceId: sequence.id, processName, type, divergence: leafData?.divergence ?? null });
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'That run did not complete.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <Panel title="The box" hint="closed set · fixed mapping">
        <div className="grid grid-cols-2 gap-2 mb-3">
          {TYPES.map(option => (
            <button
              key={option.id}
              type="button"
              onClick={() => { setType(option.id); setMeter(null); setLeaf(null); }}
              className={`rounded-input border px-3 py-2 text-left no-tap-highlight ${
                type === option.id
                  ? 'border-mint bg-surface-alt'
                  : 'border-hairline bg-surface'
              }`}
            >
              <span className={`block text-[11px] font-semibold ${type === option.id ? 'text-mint' : 'text-ink'}`}>
                {option.label}
              </span>
              <span className="block text-[9px] text-ink-mute mt-0.5">{option.hint}</span>
            </button>
          ))}
        </div>

        <div className="space-y-2.5">
          {type === 'prng' ? (
            <>
              <div>
                <Label htmlFor="cb-seed" className="text-[10px] text-ink-dim">Seed</Label>
                <Input
                  id="cb-seed"
                  value={seed}
                  onChange={e => setSeed(e.target.value)}
                  className="mt-1 h-9 rounded-input bg-surface-alt border-hairline text-[12px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="cb-space" className="text-[10px] text-ink-dim">Combination space</Label>
                  <Input
                    id="cb-space"
                    type="number"
                    min={2}
                    value={combospace}
                    onChange={e => setCombospace(e.target.value)}
                    className="mt-1 h-9 rounded-input bg-surface-alt border-hairline text-[12px]"
                  />
                </div>
                <div>
                  <Label htmlFor="cb-length" className="text-[10px] text-ink-dim">Draws</Label>
                  <Input
                    id="cb-length"
                    type="number"
                    min={1}
                    max={2000}
                    value={length}
                    onChange={e => setLength(e.target.value)}
                    className="mt-1 h-9 rounded-input bg-surface-alt border-hairline text-[12px]"
                  />
                </div>
              </div>
            </>
          ) : (
            <div>
              <Label htmlFor="cb-steps" className="text-[10px] text-ink-dim">Steps of fall</Label>
              <Input
                id="cb-steps"
                type="number"
                min={2}
                max={400}
                value={steps}
                onChange={e => setSteps(e.target.value)}
                className="mt-1 h-9 rounded-input bg-surface-alt border-hairline text-[12px]"
              />
            </div>
          )}
        </div>

        <Button
          onClick={runProcess}
          disabled={busy}
          className="mt-3 w-full h-9 rounded-input bg-mint text-void hover:opacity-90 text-[12px] font-semibold"
        >
          {busy ? <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> : <Play className="w-3.5 h-3.5 mr-2" />}
          {busy ? 'Running' : 'Run the process'}
        </Button>

        {error && <p className="text-[10px] text-danger-2083 mt-2">{error}</p>}
      </Panel>

      {leaf && (
        <Panel title="Two runs, one millionth apart" hint="same equation">
          <LeafTrajectory data={leaf} />
          <p className="text-[10px] text-ink-dim mt-2">
            Gap after {leaf.steps} steps: <span className="text-ink tabular-nums">{leaf.divergence.toFixed(3)}</span>.
            No coin was tossed. This is error sensitivity, not indeterminacy.
          </p>
        </Panel>
      )}

      {run?.outputs?.length > 0 && (
        <Panel title="Output" hint={`${run.outputs.length} values`}>
          <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto scrollbar-hide">
            {run.outputs.slice(0, 120).map((value, i) => (
              <span
                key={i}
                className="rounded-input border border-hairline bg-surface-alt px-1.5 py-0.5 text-[10px] text-ink-dim tabular-nums"
              >
                {value}
              </span>
            ))}
          </div>
          {run.outputs.length > 120 && (
            <p className="text-[9px] text-ink-mute mt-1">First 120 shown.</p>
          )}
        </Panel>
      )}

      <Panel title="Compressibility" hint="shorter than itself?">
        <CompressibilityMeter result={meter} />
      </Panel>

      {type === 'prng' && (
        <p className="text-[10px] text-ink-mute leading-relaxed px-1">
          Quick Pick terminals use a certified random number generator and the draw is audited.
          Certified means no bias toward any combination. It does not mean the output was
          undetermined. And no selection method changes your odds.
        </p>
      )}
    </div>
  );
}