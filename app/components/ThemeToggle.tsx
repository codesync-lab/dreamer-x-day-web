'use client';
import { useEffect, useState } from 'react';
import { FaMoon, FaSun } from 'react-icons/fa';
import { THEME_KEY } from '../helpers/theme';

// One icon button: switches to the other theme. The theme itself is a class on
// <html>, set before paint by the script in app/layout.tsx; this only flips it
// and remembers the choice.
//
// A choice is stored only when it differs from the system preference. Picking
// the theme the system already wants clears the key, so the site goes back to
// following the system instead of pinning a value the visitor never really chose.
const ThemeToggle = ({ className = '' }: { className?: string }) => {
  // null until mounted: the server render cannot know the theme.
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.classList.contains('dark'));
    sync();
    // Stay in step when the system theme or another tab changes it.
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const next = !document.documentElement.classList.contains('dark');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    try {
      if (next === systemDark) localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
    } catch {
      // Storage blocked: the switch still works for this page view.
    }
    document.documentElement.classList.toggle('dark', next);
    document.documentElement.classList.toggle('light', !next);
  };

  const label = dark ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`flex items-center justify-center w-10 h-10 rounded-full transition-colors ${className}`}
    >
      {/* An invisible placeholder until mounted keeps the button's size stable. */}
      {dark === null ? <FaMoon size={17} className="opacity-0" /> : dark ? <FaSun size={17} /> : <FaMoon size={17} />}
    </button>
  );
};

export default ThemeToggle;
