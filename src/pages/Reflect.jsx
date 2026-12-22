import {SimLink} from '@/components/linked/Lab';
import { Link, useSearchParams } from 'react-router-dom';
import OwnList, {useOwn} from '@/components/linked/OwnList';
import {interact} from '@/lib/bison/face/faceEngine';
import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { awardTokens } from '@/lib/tokens';
import { PageHeader, EmptyState, SaveRipple } from '@/components/MicroAnimations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Plus, Users, Trash2, Heart, Shield } from 'lucide-react';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import SensoryLogger from '@/components/SensoryLogger';
import SegmentedToyTabs from '@/components/toybox/SegmentedToyTabs';
import GameMeter from '@/components/toybox/GameMeter';
import Stamp from '@/components/toybox/Stamp';
import { toyFeedback } from '@/lib/toybox/sound';
import SecretChamber from '@/components/SecretChamber';

const TAG_OPTIONS = ['supportive', 'distant', 'inspiring', 'draining', 'honest', 'complex', 'warm', 'challenging'];

function RelationshipForm({ form, setForm, onSave, onCancel, saving }) {
  return (
    <div className="glass rounded-2xl p-6 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-xs text-muted-foreground">Name</Label>
          <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="mt-1 bg-secondary/50" placeholder="Their name..." />
        </div>
        <div>
          <Label className="text-xs text-muted-foreground">Category</Label>
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="mt-1 w-full bg-secondary/50 rounded-lg px-3 py-2 text-sm border border-border">
            <option value="friend">Friend</option>
            <option value="family">Family</option>
            <option value="partner">Partner</option>
            <option value="colleague">Colleague</option>
            <option value="acquaintance">Acquaintance</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex justify-between mb-1.5">
            <Label className="text-xs text-muted-foreground flex items-center gap-1"><Shield className="w-3 h-3" /> Trust</Label>
            <span className="text-xs font-medium text-peach">{form.trust_level}/10</span>
          </div>
          <Slider value={[form.trust_level]} onValueChange={v => setForm({ ...form, trust_level: v[0] })} min={1} max={10} step={1} />
        </div>
        <div>
          <div className="flex justify-between mb-1.5">
            <Label className="text-xs text-muted-foreground flex items-center gap-1"><Heart className="w-3 h-3" /> Closeness</Label>
            <span className="text-xs font-medium text-peach">{form.closeness_level}/10</span>
          </div>
          <Slider value={[form.closeness_level]} onValueChange={v => setForm({ ...form, closeness_level: v[0] })} min={1} max={10} step={1} />
        </div>
      </div>
      <div>
        <Label className="text-xs text-muted-foreground">Interaction Notes</Label>
        <Textarea value={form.interaction_notes} onChange={e => setForm({ ...form, interaction_notes: e.target.value })} placeholder="How do you perceive this relationship?" rows={3} className="mt-1 bg-secondary/50" />
      </div>
      <div>
        <Label className="text-xs text-muted-foreground mb-2 block">Perception Tags</Label>
        <div className="flex flex-wrap gap-2">
          {TAG_OPTIONS.map(tag => (
            <button
              key={tag}
              onClick={() => {
                toyFeedback('stamp');
                const tags = form.perception_tags?.includes(tag) ? form.perception_tags.filter(t => t !== tag) : [...(form.perception_tags || []), tag];
                setForm({ ...form, perception_tags: tags });
              }}
              className={`toy-press toy-font text-[11px] font-bold px-3 py-2 min-h-[44px] transition-all ${form.perception_tags?.includes(tag) ? 'toy-stamp' : ''}`}
              style={form.perception_tags?.includes(tag)
                ? { background: 'var(--toy-persimmon)', color: '#1E1626' }
                : { background: 'var(--toy-panel-hi)', color: 'var(--toy-ink-soft)', border: '2.5px solid var(--toy-outline)', borderRadius: 999, boxShadow: '0 3px 0 var(--toy-outline)' }}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-3">
        <Button onClick={onSave} className="flex-1 bg-peach text-background hover:bg-peach/90" disabled={saving || !form.name.trim()}>Save</Button>
        <Button onClick={onCancel} variant="outline" className="border-border">Cancel</Button>
      </div>
    </div>
  );
}

export default function Reflect() {
  const [saving,setSaving]=useState(false);
  const [issue,setIssue]=useState('');
  const [showForm, setShowForm] = useState(false);
  const [ripple, setRipple] = useState(false);
  const [params, setParams]=useSearchParams();
  const tab=['journal','sensory','secret'].includes(params.get('tab'))?params.get('tab'):'relationships';
  const setTab=value=>setParams({tab:value},{replace:true});
  const journal=useOwn('JournalEntry',tab==='journal');
  const memories=journal.rows;
  const focus=params.get('entry');
  const showFirst=rows=>focus ? [...rows].sort((a,b)=>Number(b.id===focus)-Number(a.id===focus)) : rows;
  const [form, setForm] = useState({ name: '', category: 'friend', trust_level: 5, closeness_level: 5, interaction_notes: '', perception_tags: [] });

  const source = useOwn('Relationship',tab==='relationships');
  const {rows:entries,edit:setEntries}=source;


  const handleSave = async () => {
    if(saving) return;
    if(!source.allowed || !source.online){setIssue('Reconnect and sign in to save. Your draft is still here.');return;}
    setSaving(true); setIssue('');
    try {
      const rel = await base44.entities.Relationship.create(form);
      void awardTokens(3, 'relationship_mapped').catch(()=>{});
      void interact('relationship');
      setEntries(prev => [rel, ...prev]);
      setRipple(true);
      setTimeout(() => setRipple(false), 700);
      setShowForm(false);
      setForm({ name: '', category: 'friend', trust_level: 5, closeness_level: 5, interaction_notes: '', perception_tags: [] });
    } catch {setIssue('Couldn’t save. Your draft is still here. Try again.');}
    finally {setSaving(false);}
  };

  const handleDelete = async (id) => {
    try { await base44.entities.Relationship.delete(id); setEntries(prev => prev.filter(e => e.id !== id)); } catch {setIssue('Couldn’t delete. Reconnect and try again.')}
  };

  const accent = 'hsl(48 67% 74%)';

  return (
    <div>
      <SaveRipple show={ripple} />
      <PageHeader title="Reflect" subtitle="Relationships & journal" accent={accent} />
      <div className="px-6 lg:px-10 -mt-2 mb-3 flex items-center gap-2">
        <Stamp state={ripple ? 'peak' : 'reflecting'} compact />
      </div>
      <div className="px-6 lg:px-10 pb-8">
        <Tabs value={tab} onValueChange={setTab}>
          <SegmentedToyTabs
            value={tab}
            onChange={setTab}
            tabs={[
              { id: 'relationships', label: 'People' },
              { id: 'journal', label: 'Journal' },
              { id: 'sensory', label: 'Sensory' },
              { id: 'secret', label: 'Secret' },
            ]}
          />

          <TabsContent value="relationships" className="mt-4">
            {!showForm ? (
              <button onClick={() => setShowForm(true)} className="w-full glass rounded-xl p-4 flex items-center justify-center gap-2 hover:scale-[1.01] transition-transform mb-4">
                <Plus className="w-4 h-4" style={{ color: 'hsl(21 73% 69%)' }} />
                <span className="text-sm font-medium" style={{ color: 'hsl(21 73% 69%)' }}>Map a relationship</span>
              </button>
            ) : (
              <div className="mb-4">
                <RelationshipForm form={form} setForm={setForm} onSave={handleSave} saving={saving} onCancel={() => setShowForm(false)} />
              </div>
            )}

            {issue && <p role="alert" className="link-status">{issue}</p>}
            <OwnList source={source} label="relationships" />
            {source.loaded && entries.length === 0 && !showForm ? (
              <EmptyState icon={Users} title="No relationships mapped" subtitle="Map the people in your life to understand your perceptions." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {showFirst(entries).map(rel => (
                  <div key={rel.id} data-match={focus===rel.id} className="glass rounded-xl p-4">
                  <SimLink entity="Relationship" row={rel}/>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-semibold text-sm">{rel.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{rel.category}</p>
                      </div>
                      <button onClick={() => handleDelete(rel.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      <GameMeter label="Trust" value={rel.trust_level} max={10} tone="spring" icon={Shield} suffix="/10" />
                      <GameMeter label="Closeness" value={rel.closeness_level} max={10} tone="persimmon" icon={Heart} suffix="/10" />
                    </div>
                    {rel.interaction_notes && <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{rel.interaction_notes}</p>}
                    {rel.perception_tags?.length > 0 && (
                      <div className="flex gap-1.5 mt-2 flex-wrap">
                        {rel.perception_tags.map(t => <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-peach/10 text-peach">{t}</span>)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="journal" className="mt-4">
            <Link className="link-action" to="/journal?new=1">Write in Journal →</Link>
            <OwnList source={journal} label="journal entries"/>
            {journal.loaded && memories.length === 0 ? (
              <EmptyState icon={Users} title="No journal entries" subtitle="Journal entries will appear here." />
            ) : (
              <div className="space-y-3">
                {showFirst(memories).map(entry => (
                  <div key={entry.id} data-match={focus===entry.id} className="glass rounded-xl p-4">
                  <SimLink entity="JournalEntry" row={entry}/>
                    <p className="text-sm font-semibold">{entry.title || 'Untitled'}</p>
                    <p className="text-xs text-muted-foreground mb-2">{entry.date} · Mood {entry.mood}/10</p>
                    <p className="text-sm text-muted-foreground line-clamp-3">{entry.content}</p>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="sensory" className="mt-4">
            <SensoryLogger />
          </TabsContent>

          <TabsContent value="secret" className="mt-4">
            <SecretChamber />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}