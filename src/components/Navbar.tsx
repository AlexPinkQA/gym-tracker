import React from 'react';
import { Dumbbell, History, Database, TrendingUp, CalendarDays, Globe } from 'lucide-react';
import { ActiveTab, Language } from '../types';
import { t } from '../utils/i18n';

interface NavbarProps {
  currentLetter: string;
  historyCount: number;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenBackup: () => void;
  onScrollToHistory: () => void;
  lang: Language;
  onToggleLang: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLetter,
  historyCount,
  activeTab,
  onSelectTab,
  onOpenBackup,
  onScrollToHistory,
  lang,
  onToggleLang,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-3 py-2.5 sm:px-6 sm:py-3 gap-2">
        {/* Brand / Logo */}
        <div
          onClick={() => onSelectTab('workout')}
          className="flex items-center gap-2 sm:gap-3 cursor-pointer group shrink-0"
        >
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 shadow-md shadow-emerald-500/20 group-hover:scale-105 transition">
            <Dumbbell className="h-4 w-4 sm:h-5 sm:w-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1">
              <h1 className="text-sm sm:text-base font-black tracking-tight text-white">
                GYM
              </h1>
              <span className="hidden min-[380px]:inline rounded bg-emerald-500/10 px-1 py-0.2 text-[9px] sm:text-[10px] font-extrabold text-emerald-400 border border-emerald-500/20">
                A–E
              </span>
            </div>
            <p className="text-[9px] text-slate-400 hidden sm:block">{t('splitSubtitle', lang)}</p>
          </div>
        </div>

        {/* Center / Navigation Tabs */}
        <div className="flex rounded-xl bg-slate-900/90 p-0.5 sm:p-1 border border-slate-800 shrink-0">
          <button
            onClick={() => onSelectTab('workout')}
            className={`flex items-center gap-1 sm:gap-1.5 rounded-lg px-2 sm:px-3 py-1.5 text-xs font-bold transition ${
              activeTab === 'workout'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="hidden min-[380px]:inline text-[11px] sm:text-xs">{t('tabWorkout', lang)}</span>
          </button>
          <button
            onClick={() => onSelectTab('dashboard')}
            className={`flex items-center gap-1 sm:gap-1.5 rounded-lg px-2 sm:px-3 py-1.5 text-xs font-bold transition ${
              activeTab === 'dashboard'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="hidden min-[380px]:inline text-[11px] sm:text-xs">{t('tabDashboard', lang)}</span>
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Language Switcher */}
          <button
            onClick={onToggleLang}
            className="flex items-center gap-1 rounded-xl bg-slate-900 hover:bg-slate-800 px-2 sm:px-2.5 py-1.5 text-xs font-bold text-slate-200 border border-slate-800 transition active:scale-95"
            title={lang === 'uk' ? 'Switch to English' : 'Перемкнути на українську'}
          >
            <Globe className="h-3.5 w-3.5 text-emerald-400" />
            <span className="font-mono text-[11px] sm:text-xs">{lang === 'uk' ? 'UA' : 'EN'}</span>
          </button>

          {/* Scroll to history (only when in workout tab) */}
          {activeTab === 'workout' && (
            <button
              onClick={onScrollToHistory}
              className="flex items-center gap-1 rounded-xl bg-slate-900 hover:bg-slate-800 px-2 sm:px-3 py-1.5 text-xs font-semibold text-slate-300 border border-slate-800 transition active:scale-95"
              title={lang === 'uk' ? 'Переглянути історію тренувань' : 'View workout history'}
            >
              <History className="h-3.5 w-3.5 text-emerald-400" />
              {historyCount > 0 && (
                <span className="rounded-full bg-slate-800 px-1.5 py-0.2 font-mono text-[10px] text-emerald-400 font-bold">
                  {historyCount}
                </span>
              )}
            </button>
          )}

          {/* Backup / Export / Import */}
          <button
            onClick={onOpenBackup}
            className="flex items-center gap-1 rounded-xl bg-slate-900 hover:bg-slate-800 p-1.5 sm:px-3 sm:py-1.5 text-xs font-semibold text-slate-300 border border-slate-800 transition active:scale-95"
            title={lang === 'uk' ? 'Керування даними та бекап' : 'Data management and backup'}
          >
            <Database className="h-3.5 w-3.5 text-teal-400" />
            <span className="hidden md:inline">{t('dataBtn', lang)}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
