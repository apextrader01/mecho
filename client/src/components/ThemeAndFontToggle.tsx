'use client';

import React, { useState } from 'react';
import { useTheme, FontSize } from '../context/ThemeContext';
import { Sun, Moon, Type, ChevronDown } from 'lucide-react';

export default function ThemeAndFontToggle() {
  const { theme, isDark, toggleTheme, fontSize, setFontSize } = useTheme();
  const [fontMenuOpen, setFontMenuOpen] = useState(false);

  return (
    <div className="flex items-center gap-1.5">
      {/* 1-Tap Light / Dark Mode Toggle */}
      <button
        onClick={toggleTheme}
        className="w-8 h-8 rounded-xl flex items-center justify-center border transition-all active:scale-95 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-amber-400 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700"
        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        aria-label="Toggle Theme"
      >
        {isDark ? (
          <Sun className="w-4 h-4 text-amber-400 transition-transform hover:rotate-45" />
        ) : (
          <Moon className="w-4 h-4 text-slate-700 transition-transform hover:-rotate-12" />
        )}
      </button>

      {/* Font Size Selector (Small, Medium, Large) - hidden on very small mobile header to avoid overflow, available in Account */}
      <div className="relative hidden sm:block">
        <button
          onClick={() => setFontMenuOpen(!fontMenuOpen)}
          className="h-8 px-2 rounded-xl flex items-center gap-1 border transition-all active:scale-95 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold"
          title="Adjust Text Size"
          aria-label="Font Size Selector"
        >
          <Type className="w-3.5 h-3.5 text-orange-500" />
          <span className="uppercase text-[10px] tracking-wider hidden xs:inline font-mono">
            {fontSize === 'small' ? 'A-' : fontSize === 'large' ? 'A+' : 'A'}
          </span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>

        {fontMenuOpen && (
          <div className="absolute right-0 mt-1.5 w-36 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
            <div className="px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
              Font Scale
            </div>
            {(
              [
                { id: 'small', label: 'Small (85%)', icon: 'A-' },
                { id: 'medium', label: 'Medium (100%)', icon: 'A' },
                { id: 'large', label: 'Large (115%)', icon: 'A+' }
              ] as { id: FontSize; label: string; icon: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  setFontSize(opt.id);
                  setFontMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between transition-colors ${
                  fontSize === opt.id
                    ? 'text-orange-600 dark:text-orange-400 font-black bg-orange-50 dark:bg-orange-950/40'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{opt.label}</span>
                <span className="font-mono text-[11px] font-bold opacity-60">{opt.icon}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
