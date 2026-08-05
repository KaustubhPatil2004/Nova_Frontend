import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * Renders the guide overlay into a dedicated node appended to <body>, so the backdrop/highlight/tooltip
 * escape any transformed or `overflow:hidden` ancestor and always sit above the app chrome.
 */
export default function GuidePortal({ children }: { children: ReactNode }) {
  const [container] = useState(() => {
    const el = document.createElement('div');
    el.setAttribute('data-guide-portal', '');
    return el;
  });

  useEffect(() => {
    document.body.appendChild(container);
    return () => {
      document.body.removeChild(container);
    };
  }, [container]);

  return createPortal(children, container);
}
