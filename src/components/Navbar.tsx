import React from 'react';
import { Dumbbell, History, Database, TrendingUp, CalendarDays } from 'lucide-react';
import { ActiveTab } from '../types';

interface NavbarProps {
  currentLetter: string;
  historyCount: number;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenBackup: () => void;
  onScrollToHistory: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLetter,
  historyCount,
  activeTab,
  onSelectTab,
  onOpenBackup,
  onScrollToHistory,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand / Logo */}
        <div
          onClick={() => onSelectTab('workout')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition">
            <Dumbbell className="h-5 w-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base sm:text-lg font-black tracking-tight text-white">
                GYM TRACKER
              </h1>
              <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-400 border border-emerald-500/20">
                A–E
              </span>
            </div>
            <p className="text-[10px] text-slate-400">5-денний спліт</p>
          </div>
        </div>

        {/* Center / Navigation Tabs */}
        <div className="flex rounded-2xl bg-slate-900/90 p-1 border border-slate-800">
          <button
            onClick={() => onSelectTab('workout')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              activeTab === 'workout'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            <span>Тренування</span>
          </button>
          <button
            onClick={() => onSelectTab('dashboard')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              activeTab === 'dashboard'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            <span>Дашборд</span>
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Scroll to history (only when in workout tab) */}
          {activeTab === 'workout' && (
            <button
              onClick={onScrollToHistory}
              className="flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-300 border border-slate-800 transition active:scale-95"
              title="Переглянути історію тренувань"
            >
              <History className="h-4 w-4 text-emerald-400" />
              <span className="hidden md:inline">Історія</span>
              {historyCount > 0 && (
                <span className="rounded-full bg-slate-800 px-1.5 py-0.2 font-mono text-[10px] text-slate-300">
                  {historyCount}
                </span>
              )}
            </button>
          )}

          {/* Backup / Export / Import */}
          <button
            onClick={onOpenBackup}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-300 border border-slate-800 transition active:scale-95"
            title="Керування даними та бекап"
          >
            <Database className="h-4 w-4 text-teal-400" />
            <span className="hidden md:inline">Дані</span>
          </button>
        </div>
      </div>
    </header>
  );
};
