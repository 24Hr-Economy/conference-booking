// src/components/PageHeader.jsx
// Reused across pages — title + description + slot for actions on the right.
export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
      <div>
        {eyebrow && (
          <p className="text-[11px] uppercase tracking-[0.2em] text-brass-600 dark:text-brass-400 font-medium mb-2">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-3xl md:text-4xl font-semibold text-ink-900 dark:text-cream-50 leading-tight tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-ink-500 dark:text-ink-300 max-w-xl">
            {description}
          </p>
        )}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </header>
  );
}
