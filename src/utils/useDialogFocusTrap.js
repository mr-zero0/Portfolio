import { useEffect } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusable(root) {
  if (!root) return [];
  return Array.from(root.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => {
    if (el.getAttribute('aria-hidden') === 'true') return false;
    if (el.getAttribute('tabindex') === '-1') return false;
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
  });
}

/* Traps keyboard Tab navigation inside an open modal/drawer and restores focus on close. */
export function useDialogFocusTrap(active, containerRef, { initialFocusRef } = {}) {
  useEffect(() => {
    if (!active) return undefined;
    const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const raf = requestAnimationFrame(() => {
      const root = containerRef.current;
      if (!root) return;
      const target = initialFocusRef?.current || getFocusable(root)[0] || root;
      target?.focus?.({ preventScroll: true });
    });

    const onKeyDown = (e) => {
      if (e.key !== 'Tab') return;
      const root = containerRef.current;
      if (!root) return;
      const nodes = getFocusable(root);
      if (nodes.length === 0) {
        e.preventDefault();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const cur = document.activeElement;
      if (e.shiftKey) {
        if (cur === first || !root.contains(cur)) {
          e.preventDefault();
          last.focus();
        }
      } else if (cur === last || !root.contains(cur)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKeyDown, true);
      if (prevFocus && prevFocus.isConnected) {
        prevFocus.focus({ preventScroll: true });
      }
    };
  }, [active, containerRef, initialFocusRef]);
}
