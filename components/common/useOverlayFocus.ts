'use client';

import { useEffect, type RefObject } from 'react';

const tabbableSelector = 'button, a[href], input, select, textarea, [tabindex], [contenteditable="true"]';

function isTopOverlay(panel: HTMLElement) {
  if (document.querySelector('dialog[open]')) return false;
  const layers = [...document.querySelectorAll<HTMLElement>('[data-ui-layer]')].filter(layer => layer.getClientRects().length > 0);
  const top = layers.reduce<HTMLElement | undefined>((current, layer) => {
    const zIndex = (element: HTMLElement) => Number(getComputedStyle(element).zIndex) || 0;
    return !current || zIndex(layer) >= zIndex(current) ? layer : current;
  }, undefined);
  return top === panel.closest('[data-ui-layer]');
}

export function useOverlayFocus(ref: RefObject<HTMLElement | null>, open: boolean, dismiss?: () => void) {
  useEffect(() => {
    const panel = ref.current;
    if (!open || !panel) return;

    const previous = document.activeElement;
    const fields = () => [...panel.querySelectorAll<HTMLElement>(tabbableSelector)]
      .filter(item => item.tabIndex >= 0 && !item.matches(':disabled') && item.getClientRects().length > 0);

    const frame = requestAnimationFrame(() => {
      if (isTopOverlay(panel) && !panel.contains(document.activeElement)) {
        panel.focus({ preventScroll: true });
      }
    });

    const handleKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || !isTopOverlay(panel)) return;
      if (event.key === 'Escape' && dismiss) {
        event.preventDefault();
        dismiss();
      }
      if (event.key !== 'Tab') return;
      const tabStops = fields();
      const first = tabStops[0];
      const last = tabStops.at(-1);
      const active = document.activeElement;
      if (!first) {
        event.preventDefault();
        panel.focus();
      } else if (active === panel || !panel.contains(active) || active === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKey);
      if (previous instanceof HTMLElement && previous !== document.body && previous.isConnected && !panel.contains(previous)) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [ref, open, dismiss]);
}
