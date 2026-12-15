import React, { useState, useEffect } from 'react';
import {
  History,
  Check,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
} from 'lucide-react';
import { ExerciseDefinition, Language } from '../types';
import { ExerciseSessionHistory } from '../utils/storage';
import { sound } from '../utils/sound';
import { t } from '../utils/i18n';

interface ExerciseCardProps {
  exercise: ExerciseDefinition;
  exerciseIndex: number;
  historySessions: ExerciseSessionHistory[];
  sets: {
    weight: number | string;
    reps: number | string;
    completed: boolean;
  }[];
  notes: string;
  lang: Language;
  onUpdateSet: (
    setIndex: number,
    field: 'weight' | 'reps' | 'completed',
    value: number | string | boolean
  ) => void;
  onAddSet: () => void;
  onRemoveSet: (setIndex: number) => void;
  onUpdateNotes: (notes: string) => void;
  onCompleteExercise: () => void;
  onSetCompleted?: (restSeconds?: number) => void;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  exerciseIndex,
  historySessions,
  sets,
  notes,
  lang,
  onUpdateSet,
  onAddSet,
  onRemoveSet,
  onUpdateNotes,
  onCompleteExercise,
  onSetCompleted,
}) => {
  const [showHistory, setShowHistory] = useState(true);
  const [showNotes, setShowNotes] = useState(Boolean(notes && notes.trim().length > 0));

  useEffect(() => {
    if (notes && notes.trim().length > 0) {
      setShowNotes(true);
    }
  }, [notes]);

  const handleToggleComplete = (idx: number, currentCompleted: boolean) => {
    const nextCompleted = !currentCompleted;
    onUpdateSet(idx, 'completed', nextCompleted);
    if (nextCompleted) {
      sound.playCheck();
      if (onSetCompleted) {
        onSetCompleted(90);
      }
    }
  };

  const adjustWeight = (idx: number, delta: number) => {
    const currentVal = Number(sets[idx].weight) || 0;
    const newVal = Math.max(0, parseFloat((currentVal + delta).toFixed(1)));
    onUpdateSet(idx, 'weight', newVal);
  };

  const adjustReps = (idx: number, delta: number) => {
    const currentVal = Number(sets[idx].reps) || 0;
    const newVal = Math.max(0, currentVal + delta);
    onUpdateSet(idx, 'reps', newVal);
  };

  const completedCount = sets.filter((s) => s.completed).length;
  const allCompleted = sets.length > 0 && completedCount === sets.length;

  const displayName = lang === 'en' && exercise.nameEn ? exercise.nameEn : exercise.name;

  return (
    <div
      className={`overflow-hidden rounded-2xl bg-slate-900 border transition-all ${
        allCompleted
          ? 'border-emerald-500/40 shadow-emerald-500/5 shadow-md'
          : 'border-slate-800 shadow-md'
      }`}
    >
      {/* Exercise Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 sm:p-4 border-b border-slate-800/80 bg-slate-900/50 gap-3">
        <div className="flex items-start gap-2.5 sm:gap-3">
          <div
            className={`flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-xl font-bold text-xs sm:text-sm border mt-0.5 ${
              allCompleted
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
            }`}
          >
            {allCompleted ? '✓' : exerciseIndex + 1}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-bold text-white tracking-tight leading-snug">
                {displayName}
              </h3>
              <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] sm:text-xs font-semibold text-emerald-400 border border-slate-700 shrink-0">
                {exercise.target}
              </span>
            </div>
          </div>
        </div>

        {/* Complete Exercise Button & Status Counter */}
        <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/60">
          <button
            type="button"
            onClick={onCompleteExercise}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition active:scale-95 flex-1 sm:flex-initial ${
              allCompleted
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
            }`}
            title={allCompleted ? t('exerciseCompleted', lang) : t('completeExercise', lang)}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span className="truncate">{allCompleted ? t('exerciseCompleted', lang) : t('completeExercise', lang)}</span>
          </button>

          <div className="text-xs font-mono text-slate-400 whitespace-nowrap bg-slate-950/60 px-2 py-1 rounded-lg border border-slate-800 shrink-0">
            <strong className="text-emerald-400">{completedCount}</strong>/{sets.length}
          </div>
        </div>
      </div>

      {/* History Section (Last 3 times: ONLY weight and reps) */}
      <div className="bg-slate-950/70 border-b border-slate-800/80 px-3.5 sm:px-4 py-2 sm:py-2.5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-400 transition"
          >
            <History className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span>{t('prevHistoryTitle', lang)}</span>
            {showHistory ? (
              <ChevronUp className="h-3.5 w-3.5 ml-0.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 ml-0.5" />
            )}
          </button>
        </div>

        {showHistory && (
          <div className="mt-2 space-y-1.5">
            {historySessions.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-0.5">
                {t('noHistoryYet', lang)}
              </p>
            ) : (
              historySessions.map((session, sIdx) => (
                <div
                  key={sIdx}
                  className="flex items-center gap-1.5 rounded-lg bg-slate-900/90 p-1.5 text-xs border border-slate-800/60 overflow-x-auto no-scrollbar"
                >
                  <span className="text-[11px] text-slate-500 font-medium shrink-0 mr-1">
                    #{sIdx + 1}:
                  </span>
                  <div className="flex items-center gap-1.5 flex-nowrap">
                    {session.sets.map((s, idx) => (
                      <span
                        key={idx}
                        className="rounded bg-slate-950 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300 border border-slate-800 whitespace-nowrap shrink-0"
                      >
                        {s.weight > 0 ? `${s.weight} ${t('kg', lang)}` : `0 ${t('kg', lang)}`} × {s.reps}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Sets Input Section */}
      <div className="p-3 sm:p-4 space-y-2">
        {/* Table header */}
        <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1 pb-1">
          <div className="w-6 text-center shrink-0">{t('set', lang)}</div>
          <div className="flex-1 text-center">{t('weight', lang)}</div>
          <div className="flex-1 text-center">{t('reps', lang)}</div>
          <div className="w-8 text-center shrink-0">✓</div>
        </div>

        {/* Set rows */}
        <div className="space-y-1.5 sm:space-y-2">
          {sets.map((set, setIdx) => (
            <div
              key={setIdx}
              className={`flex items-center justify-between gap-1 sm:gap-2 rounded-xl p-1.5 sm:p-2 transition-colors ${
                set.completed
                  ? 'bg-emerald-950/20 border border-emerald-500/30'
                  : 'bg-slate-800/40 border border-slate-800'
              }`}
            >
              {/* Set number */}
              <div className="w-6 text-center font-bold text-xs sm:text-sm text-slate-400 shrink-0">
                {setIdx + 1}
              </div>

              {/* Weight Input with tactile -2.5 / +2.5 buttons */}
              <div className="flex-1 flex items-center justify-center gap-0.5 sm:gap-1">
                <button
                  type="button"
                  onClick={() => adjustWeight(setIdx, -2.5)}
                  className="h-8 px-1.5 sm:px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[11px] sm:text-xs flex items-center justify-center active:scale-95 shrink-0"
                  title="-2.5 kg"
                >
                  -2.5
                </button>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  placeholder="0"
                  value={set.weight === '' ? '' : set.weight}
                  onChange={(e) =>
                    onUpdateSet(setIdx, 'weight', e.target.value === '' ? '' : Number(e.target.value))
                  }
                  className="w-13 sm:w-18 max-w-[62px] sm:max-w-none rounded-lg bg-slate-950 px-1 py-1.5 text-center font-mono text-xs sm:text-sm font-bold text-white border border-slate-700 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => adjustWeight(setIdx, 2.5)}
                  className="h-8 px-1.5 sm:px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[11px] sm:text-xs flex items-center justify-center active:scale-95 shrink-0"
                  title="+2.5 kg"
                >
                  +2.5
                </button>
              </div>

              {/* Reps Input with tactile - / + buttons */}
              <div className="flex-1 flex items-center justify-center gap-0.5 sm:gap-1">
                <button
                  type="button"
                  onClick={() => adjustReps(setIdx, -1)}
                  className="h-8 w-6 sm:w-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-95 shrink-0"
                  title="-1"
                >
                  -
                </button>
                <input
                  type="number"
                  min="0"
                  placeholder="10"
                  value={set.reps === '' ? '' : set.reps}
                  onChange={(e) =>
                    onUpdateSet(setIdx, 'reps', e.target.value === '' ? '' : Number(e.target.value))
                  }
                  className="w-10 sm:w-14 max-w-[44px] sm:max-w-none rounded-lg bg-slate-950 px-1 py-1.5 text-center font-mono text-xs sm:text-sm font-bold text-white border border-slate-700 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => adjustReps(setIdx, 1)}
                  className="h-8 w-6 sm:w-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-95 shrink-0"
                  title="+1"
                >
                  +
                </button>
              </div>

              {/* Completed Checkmark Toggle */}
              <div className="w-8 flex items-center justify-center shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleComplete(setIdx, set.completed)}
                  className={`h-8 w-8 sm:h-9 sm:w-9 rounded-xl flex items-center justify-center transition-all active:scale-90 ${
                    set.completed
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700'
                  }`}
                  title={set.completed ? 'Done' : 'Mark done'}
                >
                  <Check className="h-4 w-4 sm:h-5 sm:w-5 stroke-[3]" />
                </button>
              </div>

              {/* Delete Set button (if more than 1 set) */}
              {sets.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveSet(setIdx)}
                  className="p-1 text-slate-500 hover:text-red-400 transition shrink-0"
                  title={t('removeSet', lang)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Set Action Controls */}
        <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
          <button
            type="button"
            onClick={onAddSet}
            className="flex items-center gap-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-emerald-400 transition active:scale-95 border border-slate-700/60"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t('addSet', lang)}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowNotes(!showNotes)}
            className={`text-xs transition py-1 flex items-center gap-1.5 ${
              notes && notes.trim().length > 0
                ? 'text-amber-400 font-bold'
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            {showNotes
              ? (lang === 'en' ? '− Note' : '− Нотатка')
              : (lang === 'en' ? '+ Note' : '+ Нотатка')}
            {notes && notes.trim().length > 0 && !showNotes && (
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
            )}
          </button>
        </div>

        {/* Exercise Notes input */}
        {showNotes && (
          <div className="pt-1">
            <textarea
              rows={2}
              placeholder={lang === 'en' ? 'Notes on machine settings, technique, feeling...' : 'Нотатка: налаштування тренажера, висота сидіння, відчуття...'}
              value={notes}
              onChange={(e) => onUpdateNotes(e.target.value)}
              className="w-full rounded-xl bg-slate-950 p-2.5 text-xs text-slate-200 border border-slate-800 focus:border-emerald-500 focus:outline-none resize-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};
