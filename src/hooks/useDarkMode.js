// src/hooks/useDarkMode.js
// ----------------------------------------------------------------------------
// Persist a light/dark theme preference and toggle the `dark` class on <html>.
// Tailwind's darkMode is set to 'class' so this controls every styled element.
// ----------------------------------------------------------------------------
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'atrium:theme';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function useDarkMode() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  return { theme, toggle, isDark: theme === 'dark' };
}
