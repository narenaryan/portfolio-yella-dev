'use client';

import { useEffect, useState } from 'react';

type Theme = 'system' | 'light' | 'dark';

export function ThemeSelector() {
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    const saved = document.documentElement.dataset.theme;
    if (saved === 'light' || saved === 'dark') setTheme(saved);
  }, []);

  function changeTheme(value: Theme) {
    setTheme(value);
    document.documentElement.dataset.theme = value;
    try {
      localStorage.setItem('theme', value);
    } catch {
      // The selector still works when browser storage is unavailable.
    }
  }

  return <select className="theme-selector" aria-label="Color theme" value={theme}
    onChange={(event) => changeTheme(event.target.value as Theme)}>
    <option value="system">System</option>
    <option value="light">Light</option>
    <option value="dark">Dark</option>
  </select>;
}
