import React, { useState, useEffect } from 'react';
import {
  Clock,
  Dumbbell,
  RotateCcw,
  ChevronRight,
  Flame,
  CheckCircle,
} from 'lucide-react';
import { WorkoutDefinition, CompletedWorkout } from '../types';
import { ExerciseCard } from './ExerciseCard';
import { ExerciseSessionHistory, getNextLetter } from '../utils/storage';

interface WorkoutActiveViewProps {
  workout: WorkoutDefinition;
  history: CompletedWorkout[];
  getExerciseHistoryFor: (exerciseId: string, exerciseName: string) => ExerciseSessionHistory[];
  onFinishWorkout: (workout: CompletedWorkout) => void;
  onTriggerRestTimer: (seconds: number) => void;
}

export const WorkoutActiveView: React.FC<WorkoutActiveViewProps> = ({
  workout,
  getExerciseHistoryFor,
  onFinishWorkout,
  onTriggerRestTimer,
}) => {
  // Workout elapsed timer
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [workoutNotes, setWorkoutNotes] = useState('');

  // Exercise sets state: { [exerciseId]: { sets: [...], notes: string } }
  const [exerciseData, setExerciseData] = useState<{
    [exerciseId: string]: {
      sets: { weight: number | string; reps: number | string; completed: boolean }[];
      notes: string;
    };
  }>({});

  // Initialize and automatically remember / return previous workout weights into memory
  useEffect(() => {
    setExerciseData((prev) => {
      const nextData = { ...prev };
      workout.exercises.forEach((ex) => {
        if (!nextData[ex.id]) {
          const exHistory = getExerciseHistoryFor(ex.id, ex.name);
          const lastSession = exHistory[0];

          const initialSets = Array.from({ length: ex.defaultSets }, (_, i) => {
            const prevSet = lastSession?.sets?.[i] || lastSession?.sets?.[lastSession.sets.length - 1];
            return {
              weight: prevSet && prevSet.weight > 0 ? prevSet.weight : '',
              reps: prevSet && prevSet.reps > 0 ? prevSet.reps : '',
              completed: false,
            };
          });

          nextData[ex.id] = {
            sets: initialSets,
            notes: '',
          };
        }
      });
      return nextData;
    });
  }, [workout.id]);

  // Workout stopwatch
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatElapsed = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}хв ${s.toString().padStart(2, '0')}с`;
  };

  const handleUpdateSet = (
    exerciseId: string,
    setIndex: number,
    field: 'weight' | 'reps' | 'completed',
    value: number | string | boolean
  ) => {
    setExerciseData((prev) => {
      const currentEx = prev[exerciseId] || { sets: [], notes: '' };
      const newSets = [...currentEx.sets];
      if (newSets[setIndex]) {
        newSets[setIndex] = {
          ...newSets[setIndex],
          [field]: value,
        };
      }
      return {
        ...prev,
        [exerciseId]: {
          ...currentEx,
          sets: newSets,
        },
      };
    });
  };

  const handleAddSet = (exerciseId: string) => {
    setExerciseData((prev) => {
      const currentEx = prev[exerciseId] || { sets: [], notes: '' };
      const lastSet = currentEx.sets[currentEx.sets.length - 1];
      const newSet = {
        weight: lastSet ? lastSet.weight : '',
        reps: lastSet ? lastSet.reps : '',
        completed: false,
      };
      return {
        ...prev,
        [exerciseId]: {
          ...currentEx,
          sets: [...currentEx.sets, newSet],
        },
      };
    });
  };

  const handleRemoveSet = (exerciseId: string, setIndex: number) => {
    setExerciseData((prev) => {
      const currentEx = prev[exerciseId] || { sets: [], notes: '' };
      const newSets = currentEx.sets.filter((_, idx) => idx !== setIndex);
      return {
        ...prev,
        [exerciseId]: {
          ...currentEx,
          sets: newSets,
        },
      };
    });
  };

  const handleUpdateNotes = (exerciseId: string, notes: string) => {
    setExerciseData((prev) => ({
      ...prev,
      [exerciseId]: {
        ...(prev[exerciseId] || { sets: [] }),
        notes,
      },
    }));
  };

  // Metrics calculations
  let totalSets = 0;
  let completedSetsCount = 0;
  let currentVolumeKg = 0;

  workout.exercises.forEach((ex) => {
    const data = exerciseData[ex.id];
    if (data && data.sets) {
      totalSets += data.sets.length;
      data.sets.forEach((s) => {
        if (s.completed) {
          completedSetsCount += 1;
          const w = Number(s.weight) || 0;
          const r = Number(s.reps) || 0;
          currentVolumeKg += w * r;
        }
      });
    }
  });

  const progressPercent = totalSets > 0 ? Math.round((completedSetsCount / totalSets) * 100) : 0;

  // Finish Workout Action (Quiet, no confetti, no fanfare)
  const handleFinish = () => {
    if (completedSetsCount === 0) {
      const confirmed = window.confirm(
        'Жоден підхід не позначено як виконаний. Все одно зберегти та завершити це тренування?'
      );
      if (!confirmed) return;
    }

    const completedExercises = workout.exercises.map((ex) => {
      const data = exerciseData[ex.id] || { sets: [], notes: '' };
      return {
        exerciseId: ex.id,
        exerciseName: ex.name,
        notes: data.notes,
        sets: data.sets.map((s, idx) => ({
          setNumber: idx + 1,
          weight: Number(s.weight) || 0,
          reps: Number(s.reps) || 0,
          completed: Boolean(s.completed),
        })),
      };
    });

    const completedWorkout: CompletedWorkout = {
      id: `workout-${Date.now()}`,
      workoutLetter: workout.letter,
      workoutTitle: `${workout.title} — ${workout.subtitle}`,
      date: new Date().toISOString(),
      durationMinutes: Math.max(1, Math.round(elapsedSeconds / 60)),
      notes: workoutNotes,
      exercises: completedExercises,
      totalVolumeKg: currentVolumeKg,
      totalCompletedSets: completedSetsCount,
    };

    onFinishWorkout(completedWorkout);
  };

  const handleResetCurrent = () => {
    if (window.confirm('Скинути введені значення для цього тренування?')) {
      setExerciseData({});
      setElapsedSeconds(0);
      setWorkoutNotes('');
    }
  };

  const nextLetter = getNextLetter(workout.letter);

  return (
    <div className="space-y-6">
      {/* Workout Banner & Stats */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-5 sm:p-6 border border-slate-800 shadow-lg">
        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-black text-emerald-400 border border-emerald-500/30">
                  {workout.title}
                </span>
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-slate-400" /> {formatElapsed(elapsedSeconds)}
                </span>
              </div>
              <h2 className="mt-1 text-xl sm:text-2xl font-black text-white tracking-tight">
                {workout.subtitle}
              </h2>
            </div>

            {/* Quick stats pill */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-2xl bg-slate-850 px-3.5 py-2 border border-slate-800">
                <Dumbbell className="h-4 w-4 text-emerald-400" />
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Обʼєм</div>
                  <div className="font-mono text-sm font-black text-white">
                    {currentVolumeKg.toLocaleString()} кг
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-2xl bg-slate-850 px-3.5 py-2 border border-slate-800">
                <Flame className="h-4 w-4 text-amber-400" />
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Підходи</div>
                  <div className="font-mono text-sm font-black text-white">
                    {completedSetsCount} / {totalSets}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-400">Прогрес</span>
              <span className="font-mono font-bold text-emerald-400">{progressPercent}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Exercises List */}
      <div className="space-y-4">
        {workout.exercises.map((exercise, index) => {
          const exHistory = getExerciseHistoryFor(exercise.id, exercise.name);
          const lastSession = exHistory[0];

          const currentData = exerciseData[exercise.id] || {
            sets: Array.from({ length: exercise.defaultSets }, (_, i) => {
              const prevSet = lastSession?.sets?.[i] || lastSession?.sets?.[lastSession.sets.length - 1];
              return {
                weight: prevSet && prevSet.weight > 0 ? prevSet.weight : '',
                reps: prevSet && prevSet.reps > 0 ? prevSet.reps : '',
                completed: false,
              };
            }),
            notes: '',
          };

          return (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              exerciseIndex={index}
              historySessions={exHistory}
              sets={currentData.sets}
              notes={currentData.notes}
              onUpdateSet={(sIdx, field, val) => handleUpdateSet(exercise.id, sIdx, field, val)}
              onAddSet={() => handleAddSet(exercise.id)}
              onRemoveSet={(sIdx) => handleRemoveSet(exercise.id, sIdx)}
              onUpdateNotes={(n) => handleUpdateNotes(exercise.id, n)}
              onSetCompleted={onTriggerRestTimer}
            />
          );
        })}
      </div>

      {/* Workout Notes */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
          Нотатки тренування
        </label>
        <textarea
          rows={2}
          value={workoutNotes}
          onChange={(e) => setWorkoutNotes(e.target.value)}
          placeholder="Загальні нотатки..."
          className="w-full rounded-xl bg-slate-950 p-3 text-sm text-slate-200 border border-slate-800 placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      {/* Finish Workout Action Section */}
      <div className="sticky bottom-6 z-30 rounded-3xl bg-slate-900/95 p-4 backdrop-blur-md border border-slate-700/80 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleResetCurrent}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-slate-800 hover:bg-slate-750 px-4 py-3 text-xs font-semibold text-slate-400 hover:text-white transition active:scale-95"
            title="Очистити поля"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">Очистити</span>
          </button>

          <div className="text-xs text-slate-400">
            <div>
              Виконано: <strong className="text-white">{completedSetsCount} з {totalSets}</strong>
            </div>
            <div className="text-emerald-400">
              Наступне: Тренування {nextLetter}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleFinish}
          className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 px-6 py-3.5 text-base font-black text-slate-950 shadow-lg shadow-emerald-500/20 transition-all active:scale-95 cursor-pointer"
        >
          <CheckCircle className="h-5 w-5" />
          <span>Завершити тренування {workout.letter}</span>
          <ChevronRight className="h-5 w-5 stroke-[3]" />
        </button>
      </div>
    </div>
  );
};
