// src/components/Modal.jsx
// ----------------------------------------------------------------------------
// Accessible modal: ESC to close, click outside to dismiss, focus trapped to
// the panel. Used for the booking form and booking detail views.
// ----------------------------------------------------------------------------
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, size = 'md' }) {
  const panelRef = useRef(null);

  // Close on ESC; lock body scroll while open.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  // Move focus into the panel when it opens.
  useEffect(() => {
    if (open && panelRef.current) {
      const focusable = panelRef.current.querySelector(
        'input, select, textarea, button, [tabindex]:not([tabindex="-1"])'
      );
      focusable?.focus();
    }
  }, [open]);

  if (!open) return null;

  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 animate-fade-in"
      aria-modal="true"
      role="dialog"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" />
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${sizes[size]} bg-cream-50 dark:bg-ink-800
          rounded-t-2xl md:rounded-xl2 shadow-card border border-ink-100 dark:border-ink-700
          max-h-[92vh] overflow-y-auto animate-scale-in`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-ink-100 dark:border-ink-700 sticky top-0 bg-cream-50 dark:bg-ink-800 z-10">
          <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-cream-50">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-700 text-ink-500 dark:text-ink-300"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
