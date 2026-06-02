// src/components/Loader.jsx
// Small loading indicator. Used inline for buttons and full-page for routes.
import { Loader2 } from 'lucide-react';

export default function Loader({ label = 'Loading…', fullPage = false }) {
  const inner = (
    <div className="flex items-center gap-3 text-ink-500 dark:text-ink-300">
      <Loader2 className="animate-spin" size={18} />
      <span className="text-sm">{label}</span>
    </div>
  );

  if (!fullPage) return inner;

  return (
    <div className="flex items-center justify-center min-h-[60vh]">{inner}</div>
  );
}
