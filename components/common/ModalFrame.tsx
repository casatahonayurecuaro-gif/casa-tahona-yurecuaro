'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useOverlayFocus } from './useOverlayFocus';

export default function ModalFrame({ children, className, drawer = false }: {
  children: ReactNode;
  className: string;
  drawer?: boolean;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const headingId = useId();
  useOverlayFocus(panel, true);
  useEffect(() => {
    const element = panel.current;
    const heading = element?.querySelector<HTMLElement>('h1, h2, h3, h4');
    if (!element || !heading) return;
    if (!heading.id) heading.id = headingId;
    element.setAttribute('aria-labelledby', heading.id);
    element.removeAttribute('aria-label');
  }, [headingId]);

  return (
    <div className={`ui-overlay ${drawer ? 'ui-overlay-drawer' : ''} ${className}`} data-ui-layer>
      <div ref={panel} className="ui-modal-anchor" role="dialog" aria-modal="true" aria-label="Ventana de operación" tabIndex={-1}>
        {children}
      </div>
    </div>
  );
}
