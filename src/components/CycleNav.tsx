import React from 'react';
import { WorkoutDefinition, Language } from '../types';

interface CycleNavProps {
  workouts: WorkoutDefinition[];
  currentLetter: string;
  onSelectLetter: (letter: string) => void;
  recentLettersCompleted?: string[];
  lang?: Language;
}

export const CycleNav: React.FC<CycleNavProps> = ({
  workouts,
  currentLetter,
  onSelectLetter,
  recentLettersCompleted = [],
  lang = 'uk',
}) => {
  const currentIdx = workouts.findIndex((w) => w.letter === currentLetter);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {lang === 'uk' ? '5-денний цикл тренувань' : '5-Day Workout Cycle'}
        </span>
        <span className="text-xs font-medium text-emerald-400">
          {lang === 'uk'
            ? `Поточне: День ${currentIdx + 1} з 5 (Тренування ${currentLetter})`
            : `Active: Day ${currentIdx + 1} of 5 (Workout ${currentLetter})`}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {workouts.map((w, idx) => {
          const isActive = w.letter === currentLetter;
          const isDoneRecently = recentLettersCompleted.includes(w.letter);

          return (
            <button
              key={w.letter}
              onClick={() => onSelectLetter(w.letter)}
              className={`relative flex flex-col items-center justify-center rounded-2xl p-2.5 sm:p-3 transition-all active:scale-95 border ${
                isActive
                  ? 'bg-emerald-500/15 border-emerald-500 text-white shadow-lg shadow-emerald-500/10'
                  : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {/* Top indicator dot */}
              <div
                className={`h-1.5 w-6 rounded-full mb-1.5 transition-colors ${
                  isActive
                    ? 'bg-emerald-400'
                    : isDoneRecently
                    ? 'bg-emerald-600/60'
                    : 'bg-slate-700'
                }`}
              />

              <div className="flex items-baseline gap-1">
                <span className={`text-lg sm:text-xl font-black ${isActive ? 'text-white' : 'text-slate-300'}`}>
                  {w.letter}
                </span>
              </div>

              <span className="text-[10px] font-medium text-slate-400 truncate max-w-full hidden sm:block mt-0.5">
                {lang === 'uk' ? `День ${idx + 1}` : `Day ${idx + 1}`}
              </span>

              {isActive && (
                <span className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
