import { useContext } from 'react';
import { GuideTourContext, type GuideTourContextValue } from '../context/GuideTourProvider';

/** Access the Setup Guide Tour state/actions. Throws if used outside a `GuideTourProvider`. */
export function useGuideTour(): GuideTourContextValue {
  const ctx = useContext(GuideTourContext);
  if (!ctx) {
    throw new Error('useGuideTour must be used within a GuideTourProvider');
  }
  return ctx;
}
