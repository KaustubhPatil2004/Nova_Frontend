import { Suspense, lazy, useEffect, useState } from 'react';
import { useGuideTour } from '../hooks/useGuideTour';

/**
 * Defers loading the tour UI until it's actually needed (the picker is opened or a tour starts), then
 * keeps it mounted for the rest of the session. Mirrors the Help Center's `HelpCenterRoot` lazy pattern
 * so the guide engine stays out of the initial bundle.
 */
const GuideTourExperience = lazy(() => import('./GuideTourExperience'));

export default function GuideTourRoot() {
  const { isListOpen, phase } = useGuideTour();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (isListOpen || phase !== 'idle') setMounted(true);
  }, [isListOpen, phase]);

  if (!mounted) return null;

  return (
    <Suspense fallback={null}>
      <GuideTourExperience />
    </Suspense>
  );
}
