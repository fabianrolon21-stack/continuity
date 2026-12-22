import { base44 } from '@/api/base44Client';
import { queryClientInstance as client } from '@/lib/query-client';

// Shared by the page, dashboard and both chat surfaces. Entries expire in memory.
// Never persist query results to local storage or concatenate them into a model prompt.
export const privateTables = ['JournalEntry','Relationship','CheckIn','BisonMessage','MemoryArchive','DecisionSimulation','SensoryLog'];
export function ownQuery(id, table) {
  return {
    queryKey: ['continuity-owned', id, table], staleTime: 45000, gcTime: 15 * 60000,
    retry: false, networkMode: /** @type {const} */ ('always'), refetchOnReconnect: true,
    queryFn: async () => {
      if (!id || !privateTables.includes(table)) throw Error('Sign in first');
      if (!navigator.onLine) throw Error('Offline');
      let timer;
      try {
        const rows = await Promise.race([
          base44.entities[table].filter({ created_by_id: id },table === 'CheckIn' ? '-date' : '-created_date', 80),
          new Promise((_,reject) => {timer = setTimeout(()=>reject(Error('Timed out')),8500)})
        ]);
        return rows.filter(row => row.created_by_id === id);
      } finally { clearTimeout(timer); }
    }
  };
}
export async function ownedRows(id, table) {
  const query = ownQuery(id, table);
  if (!navigator.onLine) {
    const rows = client.getQueryData(query.queryKey);
    if (!rows) throw Error('Not yet loaded');
    return rows;
  }
  return client.fetchQuery(query);
}
export async function patchRows(id, table, fn) {
  const queryKey = ownQuery(id,table).queryKey;
  await client.cancelQueries({queryKey});
  client.setQueryData(queryKey, old => fn(old || []).slice(0,80));
  client.invalidateQueries({queryKey});
  client.invalidateQueries({queryKey:['continuity-summary',id]});
}
