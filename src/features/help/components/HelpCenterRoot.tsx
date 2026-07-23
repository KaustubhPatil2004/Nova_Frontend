import { Suspense, lazy, useEffect, useState } from 'react';
import { useHelpCenter } from '../context/HelpCenterContext';

/**
 * Defers loading the (heavy) Help Center modal until it's first opened.
 *
 * - The modal component is code-split via React.lazy, so its chunk (dialog UI + content loader) is
 *   fetched only on first open — keeping it out of the initial bundle.
 * - Once opened, the modal stays mounted so MUI's Dialog can play its close (exit) animation and
 *   manage focus restoration. `open`/`close` is driven purely by context state.
 */
const HelpCenter = lazy(() => import('./HelpCenter'));

export default function HelpCenterRoot() {
  const { isOpen } = useHelpCenter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (isOpen) setMounted(true);
  }, [isOpen]);

  if (!mounted) return null;

  return (
    <Suspense fallback={null}>
      <HelpCenter />
    </Suspense>
  );
}
