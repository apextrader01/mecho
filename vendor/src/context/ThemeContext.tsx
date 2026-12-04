'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Theme = 'light' | 'dark' | 'system';
export type FontSize = 'small' | 'medium' | 'large';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  fontSize: FontSize;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setFontSize: (size: FontSize) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('dark');
  const [isDark, setIsDark] = useState<boolean>(true);
  const [fontSize, setFontSizeState] = useState<FontSize>('medium');

  const applyTheme = (currentTheme: Theme) => {
    if (typeof window === 'undefined') return;
    let dark = true;
    if (currentTheme === 'light') {
      dark = false;
    } else if (currentTheme === 'dark') {
      dark = true;
    } else if (currentTheme === 'system') {
      dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    setIsDark(dark);
    if (dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const applyFontSize = (size: FontSize) => {
    if (typeof window === 'undefined') return;
    document.documentElement.classList.remove('font-sm', 'font-md', 'font-lg');
    if (size === 'small') {
      document.documentElement.classList.add('font-sm');
    } else if (size === 'large') {
      document.documentElement.classList.add('font-lg');
    } else {
      document.documentElement.classList.add('font-md');
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = (localStorage.getItem('shortedge_vendor_theme') as Theme) || 'dark';
      setThemeState(savedTheme);
      applyTheme(savedTheme);

      const savedFontSize = (localStorage.getItem('shortedge_vendor_font_size') as FontSize) || 'medium';
      setFontSizeState(savedFontSize);
      applyFontSize(savedFontSize);

      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleSystemChange = () => {
        const activeTheme = localStorage.getItem('shortedge_vendor_theme') as Theme;
        if (activeTheme === 'system') {
          applyTheme('system');
        }
      };

      mediaQuery.addEventListener('change', handleSystemChange);
      return () => mediaQuery.removeEventListener('change', handleSystemChange);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let scrollTimer: ReturnType<typeof setTimeout> | null = null;

    const updateKeyboardInset = () => {
      const vv = window.visualViewport;
      if (!vv) return;
      document.documentElement.style.setProperty('--vvh', `${Math.round(vv.height)}px`);
      document.documentElement.style.setProperty('--vv-top', `${Math.round(vv.offsetTop)}px`);
    };

    updateKeyboardInset();

    const handleFocusIn = (e: FocusEvent) => {
      if (window.innerWidth >= 768) return;
      const target = e.target as HTMLElement | null;
      if (!target || !['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        updateKeyboardInset();
        const scrollContainer = target.closest('.overflow-y-auto') as HTMLElement | null;
        if (scrollContainer) {
          const containerRect = scrollContainer.getBoundingClientRect();
          const targetRect = target.getBoundingClientRect();
          const offset = targetRect.top - containerRect.top - Math.min(120, containerRect.height * 0.25);
          if (Math.abs(offset) > 12) {
            scrollContainer.scrollBy({ top: offset, behavior: 'smooth' });
          }
        }
      }, 220);
    };

    const handleFocusOut = () => {
      if (scrollTimer) clearTimeout(scrollTimer);
      setTimeout(updateKeyboardInset, 120);
    };

    window.visualViewport?.addEventListener('resize', updateKeyboardInset);
    window.visualViewport?.addEventListener('scroll', updateKeyboardInset);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    return () => {
      if (scrollTimer) clearTimeout(scrollTimer);
      window.visualViewport?.removeEventListener('resize', updateKeyboardInset);
      window.visualViewport?.removeEventListener('scroll', updateKeyboardInset);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    applyTheme(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('shortedge_vendor_theme', newTheme);
    }
  };

  const toggleTheme = () => {
    const nextTheme = isDark ? 'light' : 'dark';
    setTheme(nextTheme);
  };

  const setFontSize = (size: FontSize) => {
    setFontSizeState(size);
    applyFontSize(size);
    if (typeof window !== 'undefined') {
      localStorage.setItem('shortedge_vendor_font_size', size);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark,
        fontSize,
        setTheme,
        toggleTheme,
        setFontSize
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
