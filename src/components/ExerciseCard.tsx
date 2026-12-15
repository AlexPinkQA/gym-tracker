import React, { useState } from 'react';
import {
  History,
  Check,
  Plus,
  Trash2,
  Copy,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  TrendingUp,
  Award,
} from 'lucide-react';
import { ExerciseDefinition } from '../types';
import { ExerciseSessionHistory, formatDate } from '../utils/storage';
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
  onOpenImage: (imageUrl: string, title: string) => void;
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
  onOpenImage,
  onSetCompleted,
}) => {
  const [showHistory, setShowHistory] = useState(true);
  const [showNotes, setShowNotes] = useState(!!notes);

  // Quick autofill from last session
  const copyFromLastSession = () => {
    if (historySessions.length === 0) return;
    const lastSession = historySessions[0];
    lastSession.sets.forEach((prevSet, idx) => {
      if (idx < sets.length) {
        onUpdateSet(idx, 'weight', prevSet.weight);
        onUpdateSet(idx, 'reps', prevSet.reps);
      }
    });
  };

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

  // Find max weight in history
  const allTimeMaxWeight = historySessions.reduce((max, s) => Math.max(max, s.maxWeight), 0);

  // Completed sets count
  const completedCount = sets.filter((s) => s.completed).length;

  return (
    <div className="overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 shadow-lg transition-all hover:border-slate-700">
      {/* Exercise Header */}
      <div className="flex items-start justify-between p-4 sm:p-5 border-b border-slate-800/80 bg-slate-900/50">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 font-bold text-sm border border-emerald-500/20">
            {exerciseIndex + 1}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                {exercise.name}
              </h3>
              <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-semibold text-emerald-400 border border-slate-700">
                {exercise.target}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
              <span>
                Виконано: <strong className="text-emerald-400">{completedCount}</strong> / {sets.length}
              </span>
              {allTimeMaxWeight > 0 && (
                <span className="flex items-center gap-1 text-amber-400">
                  <Award className="h-3.5 w-3.5" /> Рекорд: {allTimeMaxWeight} кг
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Thumbnail or image button */}
        <div className="flex items-center gap-2 shrink-0">
          {exercise.imageUrl && (
            <button
              type="button"
              onClick={() => onOpenImage(exercise.imageUrl!, exercise.name)}
              className="group relative h-11 w-11 overflow-hidden rounded-xl border border-slate-700 hover:border-emerald-500 transition-all active:scale-95"
              title="Переглянути фото тренажера"
            >
              <img
                src={exercise.imageUrl}
                alt={exercise.name}
                className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-transparent">
                <ImageIcon className="h-4 w-4 text-white drop-shadow" />
              </div>
            </button>
          )}
        </div>
      </div>

      {/* History Section (Last 3 training days) */}
      <div className="bg-slate-950/60 border-b border-slate-800/80 px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-400 transition"
          >
            <History className="h-3.5 w-3.5 text-emerald-400" />
            <span>Історія (3 попередні дні)</span>
            <span className="rounded-full bg-slate-800 px-1.5 py-0.2 text-[10px] text-slate-400">
              {historySessions.length}
            </span>
            {showHistory ? <ChevronUp className="h-3.5 w-3.5 ml-1" /> : <ChevronDown className="h-3.5 w-3.5 ml-1" />}
          </button>

          {historySessions.length > 0 && (
            <button
              type="button"
              onClick={copyFromLastSession}
              className="flex items-center gap-1 text-[11px] font-medium text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 px-2 py-1 rounded-md border border-emerald-500/20 transition active:scale-95"
              title="Скопіювати вагу з попереднього тренування"
            >
              <Copy className="h-3 w-3" />
              <span>Підтягнути з останнього</span>
            </button>
          )}
        </div>

        {showHistory && (
          <div className="mt-2 space-y-1.5">
            {historySessions.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-1">
                Поки що немає попередніх записів. Введіть вагу та повторення — вони збережуться для наступного разу!
              </p>
            ) : (
              historySessions.map((session, sIdx) => (
                <div
                  key={sIdx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 rounded-lg bg-slate-900/80 p-2 text-xs border border-slate-800/60"
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-bold text-slate-300">
                      {session.workoutLetter}
                    </span>
                    <span className="text-slate-400 font-medium">
                      {formatDate(session.date)}:
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {session.sets.map((s, idx) => (
                        <span
                          key={idx}
                          className="rounded bg-slate-950 px-1.5 py-0.5 font-mono text-[11px] text-emerald-300 border border-slate-800"
                        >
                          {s.weight > 0 ? `${s.weight}кг` : '0кг'} × {s.reps}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-auto text-[11px] text-slate-400">
                    <span className="flex items-center gap-1 text-slate-300">
                      <TrendingUp className="h-3 w-3 text-emerald-400" /> Макс: <strong>{session.maxWeight} кг</strong>
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Sets Input Table */}
      <div className="p-4 sm:p-5 space-y-3">
        {/* Table header */}
        <div className="grid grid-cols-12 gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1">
          <div className="col-span-1 text-center">Сет</div>
          <div className="col-span-2 text-center text-slate-500 hidden sm:block">Попередня</div>
          <div className="col-span-6 sm:col-span-5 text-center">Вага (кг)</div>
          <div className="col-span-3 sm:col-span-3 text-center">Повтори</div>
          <div className="col-span-2 sm:col-span-1 text-center">Статус</div>
        </div>

        {/* Set rows */}
        <div className="space-y-2">
          {sets.map((set, setIdx) => {
            const lastSession = historySessions[0];
            const prevSet = lastSession?.sets?.[setIdx];

            return (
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

                {/* Previous session reference */}
                <div className="col-span-2 text-center text-xs font-mono text-slate-500 hidden sm:block">
                  {prevSet ? `${prevSet.weight} × ${prevSet.reps}` : '—'}
                </div>

                {/* Weight Input with tactile step buttons */}
                <div className="col-span-6 sm:col-span-5 flex items-center justify-center gap-1">
                  <button
                    type="button"
                    onClick={() => adjustWeight(setIdx, -2.5)}
                    className="h-8 w-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-95"
                    title="-2.5 кг"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    placeholder={prevSet ? String(prevSet.weight) : '0'}
                    value={set.weight === '' ? '' : set.weight}
                    onChange={(e) => onUpdateSet(setIdx, 'weight', e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-16 sm:w-20 rounded-lg bg-slate-950 px-2 py-1.5 text-center font-mono text-sm font-bold text-white border border-slate-700 focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => adjustWeight(setIdx, 2.5)}
                    className="h-8 w-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-95"
                    title="+2.5 кг"
                  >
                    +
                  </button>
                </div>

                {/* Reps Input */}
                <div className="col-span-3 sm:col-span-3 flex items-center justify-center gap-1">
                  <button
                    type="button"
                    onClick={() => adjustReps(setIdx, -1)}
                    className="h-8 w-6 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-95"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    placeholder={prevSet ? String(prevSet.reps) : '10'}
                    value={set.reps === '' ? '' : set.reps}
                    onChange={(e) => onUpdateSet(setIdx, 'reps', e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-11 sm:w-14 rounded-lg bg-slate-950 px-1 py-1.5 text-center font-mono text-sm font-bold text-white border border-slate-700 focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => adjustReps(setIdx, 1)}
                    className="h-8 w-6 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-95"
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
            );
          })}
        </div>

        {/* Set action buttons (+ Add set, - Remove set, Notes toggle) */}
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

        {/* Exercise notes input */}
        {showNotes && (
          <div className="pt-2">
            <input
              type="text"
              value={notes}
              onChange={(e) => onUpdateNotes(e.target.value)}
              placeholder="Нотатка (наприклад: сидіння на позначці 3, вага пішла легко)"
              className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-800 placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};
