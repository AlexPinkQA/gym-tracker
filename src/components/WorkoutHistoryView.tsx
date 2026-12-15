import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Dumbbell,
  ChevronDown,
  ChevronUp,
  Trash2,
  Filter,
} from 'lucide-react';
import { CompletedWorkout, Language } from '../types';
import { formatDateTime } from '../utils/storage';
import { t } from '../utils/i18n';

interface WorkoutHistoryViewProps {
  history: CompletedWorkout[];
  onDeleteWorkout: (id: string) => void;
  onLoadSampleData: () => void;
  lang?: Language;
}

export const WorkoutHistoryView: React.FC<WorkoutHistoryViewProps> = ({
  history,
  onDeleteWorkout,
  onLoadSampleData,
  lang = 'uk',
}) => {
  const [filterLetter, setFilterLetter] = useState<string>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(history[0]?.id || null);

  const filteredHistory =
    filterLetter === 'ALL'
      ? history
      : history.filter((w) => w.workoutLetter === filterLetter);

  // Overall metrics
  const totalWorkouts = history.length;
  const totalVolumeAllTime = history.reduce((sum, w) => sum + (w.totalVolumeKg || 0), 0);
  const totalSetsAllTime = history.reduce((sum, w) => sum + (w.totalCompletedSets || 0), 0);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleDelete = (id: string, title: string) => {
    const confirmMsg =
      lang === 'uk'
        ? `Ви дійсно бажаєте видалити запис: "${title}"?`
        : `Are you sure you want to delete: "${title}"?`;
    if (window.confirm(confirmMsg)) {
      onDeleteWorkout(id);
    }
  };

  return (
    <div id="workout-history-section" className="rounded-2xl sm:rounded-3xl bg-slate-900/90 border border-slate-800 p-4 sm:p-7 shadow-xl space-y-5 sm:space-y-6">
      {/* Header and Summary stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Calendar className="h-6 w-6 text-emerald-400" />
            <span>{t('historySectionTitle', lang)}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            {lang === 'uk'
              ? 'Архів усіх виконаних днів з точними підходами та вагою'
              : 'Archive of all completed days with exact sets, weights, and repetitions'}
          </p>
        </div>

        {/* Global summary chips */}
        {totalWorkouts > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <div className="rounded-xl bg-slate-800/80 px-3 py-1.5 text-xs border border-slate-700/60">
              <span className="text-slate-400">{lang === 'uk' ? 'Тренувань: ' : 'Workouts: '}</span>
              <strong className="text-white font-mono">{totalWorkouts}</strong>
            </div>
            <div className="rounded-xl bg-slate-800/80 px-3 py-1.5 text-xs border border-slate-700/60">
              <span className="text-slate-400">{lang === 'uk' ? 'Загальний тоннаж: ' : 'Total volume: '}</span>
              <strong className="text-emerald-400 font-mono">
                {(totalVolumeAllTime / 1000).toFixed(1)} {lang === 'uk' ? 'т' : 't'}
              </strong>
            </div>
            <div className="rounded-xl bg-slate-800/80 px-3 py-1.5 text-xs border border-slate-700/60">
              <span className="text-slate-400">{lang === 'uk' ? 'Підходів: ' : 'Sets: '}</span>
              <strong className="text-teal-400 font-mono">{totalSetsAllTime}</strong>
            </div>
          </div>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-slate-500 flex items-center gap-1 mr-1">
            <Filter className="h-3 w-3" /> {lang === 'uk' ? 'Фільтр:' : 'Filter:'}
          </span>
          {['ALL', 'A', 'B', 'C', 'D', 'E'].map((letter) => (
            <button
              key={letter}
              onClick={() => setFilterLetter(letter)}
              className={`rounded-lg sm:rounded-xl px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-bold transition active:scale-95 ${
                filterLetter === letter
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-800/70 text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {letter === 'ALL' ? (lang === 'uk' ? 'Всі' : 'All') : <><span className="hidden sm:inline">День </span>{letter}</>}
            </button>
          ))}
        </div>

        {history.length === 0 && (
          <button
            onClick={onLoadSampleData}
            className="text-xs font-medium text-emerald-400 hover:text-emerald-300 underline underline-offset-4"
          >
            + {t('loadDemoHistory', lang)}
          </button>
        )}
      </div>

      {/* Empty state */}
      {filteredHistory.length === 0 ? (
        <div className="rounded-2xl bg-slate-950/60 border border-dashed border-slate-800 p-8 text-center space-y-3">
          <Dumbbell className="mx-auto h-12 w-12 text-slate-600" />
          <h4 className="text-base font-bold text-slate-300">
            {filterLetter === 'ALL'
              ? (lang === 'uk' ? 'Поки що немає збережених тренувань' : 'No completed workouts saved yet')
              : (lang === 'uk' ? `Немає збережених тренувань для Дня ${filterLetter}` : `No completed workouts for Day ${filterLetter}`)}
          </h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {lang === 'uk'
              ? 'Завершіть своє поточне тренування вгорі або натисніть кнопку нижче, щоб додати зразкові дані.'
              : 'Complete your current workout above or click the button below to load sample demo data.'}
          </p>
          <button
            onClick={onLoadSampleData}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-750 px-4 py-2 text-xs font-bold text-emerald-400 border border-slate-700 transition active:scale-95"
          >
            {t('loadDemoHistory', lang)}
          </button>
        </div>
      ) : (
        /* History list */
        <div className="space-y-3">
          {filteredHistory.map((workout) => {
            const isExpanded = expandedId === workout.id;

            return (
              <div
                key={workout.id}
                className="overflow-hidden rounded-2xl bg-slate-950/70 border border-slate-800 transition hover:border-slate-700"
              >
                {/* Header item */}
                <div
                  onClick={() => toggleExpand(workout.id)}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 cursor-pointer hover:bg-slate-900/40 select-none"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 font-black text-lg border border-emerald-500/20">
                      {workout.workoutLetter}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">
                        {workout.workoutTitle}
                      </h4>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-slate-500" />
                          {formatDateTime(workout.date)}
                        </span>
                        {workout.durationMinutes && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-slate-500" />
                            {workout.durationMinutes} {lang === 'uk' ? 'хв' : 'min'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/60">
                    <div className="flex items-center gap-2">
                      <div className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-mono font-bold text-slate-300 border border-slate-800">
                        {workout.totalCompletedSets} {lang === 'uk' ? 'сетів' : 'sets'}
                      </div>
                      <div className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-mono font-bold text-emerald-400 border border-slate-800">
                        {workout.totalVolumeKg.toLocaleString()} {t('kg', lang)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(workout.id, workout.workoutTitle);
                        }}
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-950/40 hover:text-red-400 transition"
                        title={lang === 'uk' ? 'Видалити цей запис' : 'Delete this record'}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <button className="rounded-lg p-2 text-slate-400">
                        {isExpanded ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="border-t border-slate-800/80 bg-slate-900/40 p-4 space-y-3">
                    {workout.notes && (
                      <div className="rounded-xl bg-slate-950 p-3 text-xs text-slate-300 border border-slate-800 italic">
                        "{workout.notes}"
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {workout.exercises.map((ex, eIdx) => {
                        const validSets = ex.sets.filter(
                          (s) => s.completed || s.weight > 0 || s.reps > 0
                        );
                        if (validSets.length === 0) return null;

                        return (
                          <div
                            key={eIdx}
                            className="rounded-xl bg-slate-950/80 p-3 border border-slate-800/70 space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-white">
                                {eIdx + 1}. {ex.exerciseName}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 flex-wrap">
                              {validSets.map((s, sIdx) => (
                                <span
                                   key={sIdx}
                                   className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-200 border border-slate-800"
                                >
                                  <span className="text-slate-500 text-[10px]">#{s.setNumber}:</span>
                                  <strong className="text-emerald-400">{s.weight} {t('kg', lang)}</strong>
                                  <span className="text-slate-400">× {s.reps}</span>
                                </span>
                              ))}
                            </div>

                            {ex.notes && (
                              <p className="text-[10px] text-slate-500 italic mt-1">
                                {ex.notes}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
