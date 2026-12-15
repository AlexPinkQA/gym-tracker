import React, { useState } from 'react';
import {
  History,
  Check,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { ExerciseDefinition } from '../types';
import { ExerciseSessionHistory } from '../utils/storage';
import { sound } from '../utils/sound';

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
  onUpdateSet: (
    setIndex: number,
    field: 'weight' | 'reps' | 'completed',
    value: number | string | boolean
  ) => void;
  onAddSet: () => void;
  onRemoveSet: (setIndex: number) => void;
  onUpdateNotes: (notes: string) => void;
  onSetCompleted?: (restSeconds?: number) => void;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  exerciseIndex,
  historySessions,
  sets,
  notes,
  onUpdateSet,
  onAddSet,
  onRemoveSet,
  onUpdateNotes,
  onSetCompleted,
}) => {
  const [showHistory, setShowHistory] = useState(true);
  const [showNotes, setShowNotes] = useState(!!notes);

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

  return (
    <div className="overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 shadow-md transition-all">
      {/* Exercise Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800/80 bg-slate-900/50">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 font-bold text-sm border border-emerald-500/20">
            {exerciseIndex + 1}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-white tracking-tight">
                {exercise.name}
              </h3>
              <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-semibold text-emerald-400 border border-slate-700">
                {exercise.target}
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400">
          <strong className="text-emerald-400">{completedCount}</strong> / {sets.length}
        </div>
      </div>

      {/* History Section (Last 3 times: ONLY weight and reps) */}
      <div className="bg-slate-950/70 border-b border-slate-800/80 px-4 py-2.5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-400 transition"
          >
            <History className="h-3.5 w-3.5 text-emerald-400" />
            <span>Історія (3 попередні рази):</span>
            {showHistory ? <ChevronUp className="h-3.5 w-3.5 ml-0.5" /> : <ChevronDown className="h-3.5 w-3.5 ml-0.5" />}
          </button>
        </div>

        {showHistory && (
          <div className="mt-2 space-y-1.5">
            {historySessions.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-0.5">
                Поки що немає попередніх записів для цієї вправи
              </p>
            ) : (
              historySessions.map((session, sIdx) => (
                <div
                  key={sIdx}
                  className="flex items-center gap-1.5 rounded-lg bg-slate-900/90 p-1.5 text-xs border border-slate-800/60 overflow-x-auto"
                >
                  <span className="text-[11px] text-slate-500 font-medium shrink-0 mr-1">
                    #{sIdx + 1}:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {session.sets.map((s, idx) => (
                      <span
                        key={idx}
                        className="rounded bg-slate-950 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300 border border-slate-800 whitespace-nowrap"
                      >
                        {s.weight > 0 ? `${s.weight} кг` : '0 кг'} × {s.reps}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Sets Input Table */}
      <div className="p-4 space-y-2.5">
        {/* Table header */}
        <div className="grid grid-cols-12 gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1">
          <div className="col-span-1 text-center">Сет</div>
          <div className="col-span-6 sm:col-span-6 text-center">Вага (кг)</div>
          <div className="col-span-3 sm:col-span-4 text-center">Повтори</div>
          <div className="col-span-2 sm:col-span-1 text-center">Статус</div>
        </div>

        {/* Set rows */}
        <div className="space-y-2">
          {sets.map((set, setIdx) => (
            <div
              key={setIdx}
              className={`grid grid-cols-12 items-center gap-2 rounded-xl p-2 transition-colors ${
                set.completed
                  ? 'bg-emerald-950/20 border border-emerald-500/30'
                  : 'bg-slate-800/40 border border-slate-800'
              }`}
            >
              {/* Set number */}
              <div className="col-span-1 text-center font-bold text-sm text-slate-300">
                {setIdx + 1}
              </div>

              {/* Weight Input with tactile -2.5 / +2.5 buttons */}
              <div className="col-span-6 sm:col-span-6 flex items-center justify-center gap-1">
                <button
                  type="button"
                  onClick={() => adjustWeight(setIdx, -2.5)}
                  className="h-8 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-95"
                  title="-2.5 кг"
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
                  className="w-16 sm:w-20 rounded-lg bg-slate-950 px-2 py-1.5 text-center font-mono text-sm font-bold text-white border border-slate-700 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => adjustWeight(setIdx, 2.5)}
                  className="h-8 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-95"
                  title="+2.5 кг"
                >
                  +2.5
                </button>
              </div>

              {/* Reps Input with tactile - / + buttons */}
              <div className="col-span-3 sm:col-span-4 flex items-center justify-center gap-1">
                <button
                  type="button"
                  onClick={() => adjustReps(setIdx, -1)}
                  className="h-8 w-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-95"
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
                  className="w-11 sm:w-14 rounded-lg bg-slate-950 px-1 py-1.5 text-center font-mono text-sm font-bold text-white border border-slate-700 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => adjustReps(setIdx, 1)}
                  className="h-8 w-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-95"
                >
                  +
                </button>
              </div>

              {/* Completed Checkmark Toggle */}
              <div className="col-span-2 sm:col-span-1 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => handleToggleComplete(setIdx, set.completed)}
                  className={`h-9 w-9 rounded-xl flex items-center justify-center transition-all active:scale-90 ${
                    set.completed
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700'
                  }`}
                  title={set.completed ? 'Підхід виконано' : 'Позначити виконаним'}
                >
                  <Check className="h-5 w-5 stroke-[3]" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Set action buttons */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onAddSet}
              className="flex items-center gap-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 border border-slate-700/80 transition active:scale-95"
            >
              <Plus className="h-3.5 w-3.5 text-emerald-400" />
              <span>Додати підхід</span>
            </button>
            {sets.length > 1 && (
              <button
                type="button"
                onClick={() => onRemoveSet(sets.length - 1)}
                className="rounded-lg bg-slate-800/50 hover:bg-red-950/30 hover:text-red-400 px-2.5 py-1.5 text-xs text-slate-400 transition"
                title="Видалити останній підхід"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowNotes(!showNotes)}
            className="text-xs text-slate-400 hover:text-slate-200 underline decoration-slate-600 underline-offset-4"
          >
            {showNotes ? 'Приховати нотатку' : notes ? 'Редагувати нотатку' : '+ Нотатка'}
          </button>
        </div>

        {/* Notes input */}
        {showNotes && (
          <div className="pt-2">
            <input
              type="text"
              value={notes}
              onChange={(e) => onUpdateNotes(e.target.value)}
              placeholder="Нотатка до вправи..."
              className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-800 placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};
