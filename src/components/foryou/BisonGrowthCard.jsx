import FacePanel from '@/components/face/FacePanel';
import EggSelection from '@/components/face/EggSelection';

// Phase 5 growth, moved off Sanctuary and onto For You. Progression only: it
// changes how Bison presents itself, never safety, privacy, or authority.
export default function BisonGrowthCard({ initialState = null }) {
  return <>
    {!initialState?.eggColor && <EggSelection onHatched={()=>{}} />}
    {initialState && <FacePanel state={initialState} onChange={()=>{}} frameless />}
  </>;
}
