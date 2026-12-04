import { useState } from 'react';
import FacePanel from '@/components/face/FacePanel';
import EggSelection from '@/components/face/EggSelection';

// Phase 5 growth, moved off Sanctuary and onto For You. Progression only: it
// changes how Bison presents itself, never safety, privacy, or authority.
export default function BisonGrowthCard({ initialState = null }) {
  const [local, setLocal] = useState(null);
  const faceState = local || initialState;

  const apply = next => {
    setLocal(next);
  };

  if (!faceState) {
    return <EggSelection onHatched={apply} />;
  }

  return <FacePanel state={faceState} onChange={apply} frameless />;
}