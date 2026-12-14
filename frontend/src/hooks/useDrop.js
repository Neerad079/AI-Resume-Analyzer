import { useState } from 'react';

// Lets a file be dropped anywhere on an element: spread `props` on it. `over` is true while a file hovers above.
export function useDrop(onFile) {
  const [over, setOver] = useState(false);
  const holdsFile = (e) => [...(e.dataTransfer?.types ?? [])].includes('Files');
  return {
    over,
    props: {
      onDragOver: (e) => { if (!holdsFile(e)) return; e.preventDefault(); setOver(true); },
      onDragLeave: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); },
      onDrop: (e) => { if (!holdsFile(e)) return; e.preventDefault(); setOver(false); onFile(e.dataTransfer.files[0]); },
    },
  };
}
