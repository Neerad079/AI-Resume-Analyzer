import { createContext, useContext } from 'react';

export const DeskContext = createContext(null);

// What's on your desk while you're signed in. See DeskProvider for what's in it.
export function useDesk() {
  const desk = useContext(DeskContext);
  if (!desk) throw new Error('useDesk must be used within DeskProvider');
  return desk;
}
