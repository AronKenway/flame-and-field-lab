import { useEffect, useState } from 'react';
import { SITE_CONFIG, type Lang } from '@/config/site';

export type Theme = 'light' | 'dark';

export function readLang(): Lang {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.lang;
    if (attr === 'en' || attr === 'zh') return attr;
  }
  return SITE_CONFIG.defaultLang;
}

export function readTheme(): Theme {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme;
    if (attr === 'light' || attr === 'dark') return attr;
  }
  return 'dark';
}

export function setLangPreference(next: Lang) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.lang = next;
  document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
  try {
    localStorage.setItem('ff-lang', next);
  } catch {}
  window.dispatchEvent(new CustomEvent<Lang>('ff:langchange', { detail: next }));
}

export function setThemePreference(next: Theme) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem('ff-theme', next);
  } catch {}
  window.dispatchEvent(new CustomEvent<Theme>('ff:themechange', { detail: next }));
}

export function useSiteLang(): Lang {
  const [lang, setLang] = useState<Lang>(SITE_CONFIG.defaultLang);

  useEffect(() => {
    setLang(readLang());
    const handler = (e: Event) => {
      const next = (e as CustomEvent<Lang>).detail || readLang();
      setLang(next);
    };
    window.addEventListener('ff:langchange', handler);
    return () => window.removeEventListener('ff:langchange', handler);
  }, []);

  return lang;
}

export function useSiteTheme(): Theme {
  const [theme, setTheme] = useState<Theme>('dark'); // the site opens dark by default

  useEffect(() => {
    setTheme(readTheme());
    const handler = (e: Event) => {
      const next = (e as CustomEvent<Theme>).detail || readTheme();
      setTheme(next);
    };
    window.addEventListener('ff:themechange', handler);
    return () => window.removeEventListener('ff:themechange', handler);
  }, []);

  return theme;
}
