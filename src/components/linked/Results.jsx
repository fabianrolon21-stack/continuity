import {useState,useSyncExternalStore} from 'react';
import {Link} from 'react-router-dom';
import {useAuth} from '@/lib/AuthContext';
import {feedback} from '@/lib/bison/link/commands';
import {getWatch,onWatch,watch,stopWatch,safeTopic} from '@/lib/bison/link/research';
import {useConnected} from './OwnList';
import {Compass,ThumbsUp,ThumbsDown,ArrowUpRight} from 'lucide-react';

function WatchItem({hit}){
  const {user}=useAuth();
  const [choice,set]=useState('');
  function rate(delta){
    const saved=feedback(user?.id,hit.table,delta);
    set(saved?'Updated future rankings':'Storage unavailable');
  }
  return <div className="link-hit">
    <Link to={hit.to}><b>{hit.label} <ArrowUpRight size={14}/></b>{hit.excerpt&&<span>{hit.excerpt}</span>}</Link>
    {hit.table && <div>{choice||<>Useful result?
      <button title="Prefer this source" aria-label="Prefer this source" onClick={()=>rate(1)}><ThumbsUp size={14}/></button>
      <button title="Prefer this source less" aria-label="Prefer this source less" onClick={()=>rate(-1)}><ThumbsDown size={14}/></button></>}</div>}
  </div>
}
export default function Results({data,send}){
  return <div className="link-results">
    {data.caption&&<small>{data.caption}</small>}
    {data.links?.map((hit,i)=>hit.to?<WatchItem key={hit.to+i} hit={hit}/>:<a key={i} href={hit.href} target="_blank" rel="noopener noreferrer">{hit.label}</a>)}
    {data.more&&<button onClick={()=>send('show more')}>Show more</button>}
  </div>
}
export function Research({compact=false}){
  const current=useSyncExternalStore(onWatch,getWatch);
  const online=useConnected();
  const {user}=useAuth();
  const [value,set]=useState('');
  const [error,say]=useState('');
  const [loading,busy]=useState(false);
  if(compact&&!current.topic)return null;
  const start=async e=>{
    e.preventDefault();
    if(loading)return;
    busy(true);say('');
    try{
      if(await watch(value.trim()))set('');
      else say('Sign in, go online and enable Web / Wikipedia in Privacy.');
    }finally{busy(false)}
  };
  return <section className="link-research">
    <h3><Compass size={18}/> {current.topic?'Following · '+current.topic:'Follow a public topic'}</h3>
    {current.topic&&<>
      <p role="status">{!online?'Offline · Last saved results':current.busy?'Looking for changes…':current.note||'Waiting for the next check'}</p>
      {!!current.checked&&<small>Wikipedia · CC BY-SA · {new Date(current.checked).toLocaleString()}</small>}
      {current.hits.slice(0,compact?1:3).map(h=><a key={h.id} href={h.href} rel="noopener noreferrer" target="_blank"><b>{h.label} ↗</b>{!compact&&<span>{h.excerpt}</span>}</a>)}
      <div><button onClick={stopWatch}>Stop & clear</button>{compact&&<Link to="/work">All results →</Link>}</div>
    </>}
    {!compact&&<>
      <p>Only this topic goes to Wikipedia. I check now, then every 30 minutes while the app is open, visible, online and idle. Topic and results stay in this browser until you clear them.</p>
      <form onSubmit={start}><input aria-label="Public topic" value={value} onChange={e=>set(e.target.value)} maxLength={140} placeholder="Try solar energy"/>
      <button disabled={!user?.id||!online||loading||!safeTopic(value.trim())}>{current.topic?'Replace':'Follow'}</button></form>
      {error&&<p role="alert">{error}</p>}
      <Link to="/privacy">Review web access →</Link>
    </>}
  </section>
}
