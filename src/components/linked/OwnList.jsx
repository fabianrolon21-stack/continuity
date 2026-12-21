import {useQuery} from '@tanstack/react-query';
import {useAuth} from '@/lib/AuthContext';
import {ownQuery, patchRows} from '@/lib/bison/link/records';
import {buildCognitiveContext} from '@/lib/bison/cognitiveContext';
import {useEffect,useState} from 'react';

export function useConnected() {
  const [online, set] = useState(()=>navigator.onLine);
  useEffect(()=>{
    const sync = ()=>set(navigator.onLine);
    window.addEventListener('online',sync);
    window.addEventListener('offline',sync);
    return ()=>{window.removeEventListener('online',sync);window.removeEventListener('offline',sync)};
  },[]);
  return online;
}
export function useOwn(table, enabled=true) {
  const {user}=useAuth();
  const online=useConnected();
  const query = useQuery({...ownQuery(user?.id, table),enabled: !!user?.id && online && enabled});
  return {rows: query.data || [], loaded: !!query.data, error: query.isError, online,
    active: enabled, allowed: !!user?.id, pending: query.isFetching, reload: ()=>query.refetch(),
    edit: fn=>patchRows(user?.id,table,fn)};
}
export default function OwnList({source, label='entries'}) {
  if (!source.active) return null;
  const message = !source.allowed ? 'Sign in to see your '+label+'.' :
    !source.online ? source.loaded ? 'Offline · Showing the last view in this session.' : 'Offline · Reconnect to load your '+label+'.' :
    source.error ? 'Couldn’t refresh your '+label+'.' :
    !source.loaded ? 'Loading your '+label+'…' : '';
  if(!message) return null;
  return <div role="status" className="link-status">{message}
    {source.allowed && source.online && source.error && <button disabled={source.pending} onClick={source.reload}>Retry</button>}
  </div>
}

export function useSummary(){
  const {user}=useAuth();
  const online=useConnected();
  return useQuery({queryKey:['continuity-summary',user?.id],enabled:!!user?.id&&online,
    queryFn:()=>buildCognitiveContext(user.id),staleTime:120000,retry:false}).data;
}
