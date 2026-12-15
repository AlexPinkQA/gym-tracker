import { CompletedWorkout, ActiveWorkoutState, BodyMeasurement } from '../types';

const STORAGE_KEYS = {
  HISTORY: 'gym_tracker_history_v1',
  ACTIVE_DRAFT: 'gym_tracker_active_draft_v1',
  CURRENT_LETTER: 'gym_tracker_current_letter_v1',
  TIMER_DEFAULT: 'gym_tracker_timer_default_v1',
  BODY_MEASUREMENTS: 'gym_tracker_body_measurements_v1',
};

export function loadHistory(): CompletedWorkout[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to load history from localStorage', e);
    return [];
  }
}

export function saveHistory(history: CompletedWorkout[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save history to localStorage', e);
  }
}

export function loadCurrentLetter(): string {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.CURRENT_LETTER);
    if (val && ['A', 'B', 'C', 'D', 'E'].includes(val)) {
      return val;
    }
    // Determine next letter based on latest workout in history
    const history = loadHistory();
    if (history.length > 0) {
      const last = history[0]; // assuming latest is at index 0
      return getNextLetter(last.workoutLetter);
    }
    return 'A';
  } catch {
    return 'A';
  }
}

export function saveCurrentLetter(letter: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CURRENT_LETTER, letter);
  } catch (e) {
    console.error('Failed to save current letter', e);
  }
}

export function loadActiveDraft(): ActiveWorkoutState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_DRAFT);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load active draft', e);
    return null;
  }
}

export function saveActiveDraft(draft: ActiveWorkoutState | null): void {
  try {
    if (draft === null) {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_DRAFT);
    } else {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_DRAFT, JSON.stringify(draft));
    }
  } catch (e) {
    console.error('Failed to save active draft', e);
  }
}

export function getNextLetter(current: string): string {
  const cycle = ['A', 'B', 'C', 'D', 'E'];
  const idx = cycle.indexOf(current);
  if (idx === -1 || idx === cycle.length - 1) {
    return 'A';
  }
  return cycle[idx + 1];
}

export function getPrevLetter(current: string): string {
  const cycle = ['A', 'B', 'C', 'D', 'E'];
  const idx = cycle.indexOf(current);
  if (idx <= 0) {
    return 'E';
  }
  return cycle[idx - 1];
}

export interface ExerciseSessionHistory {
  date: string;
  workoutLetter: string;
  workoutTitle: string;
  sets: { setNumber: number; weight: number; reps: number }[];
  maxWeight: number;
  totalVolume: number;
  notes?: string;
}

// Find history from the 3 most recent sessions for an exercise
export function getExerciseHistory(
  history: CompletedWorkout[],
  exerciseId: string,
  exerciseName: string,
  limit = 3
): ExerciseSessionHistory[] {
  const results: ExerciseSessionHistory[] = [];
  const normalizedTargetName = normalizeExerciseName(exerciseName);

  for (const workout of history) {
    const matchedEx = workout.exercises.find((ex) => {
      if (ex.exerciseId && ex.exerciseId === exerciseId) return true;
      return normalizeExerciseName(ex.exerciseName) === normalizedTargetName;
    });

    if (matchedEx && matchedEx.sets && matchedEx.sets.length > 0) {
      const validSets = matchedEx.sets.filter((s) => s.completed || s.weight > 0 || s.reps > 0);
      if (validSets.length > 0) {
        const maxWeight = Math.max(...validSets.map((s) => Number(s.weight) || 0));
        const totalVolume = validSets.reduce((sum, s) => sum + (Number(s.weight) || 0) * (Number(s.reps) || 0), 0);

        results.push({
          date: workout.date,
          workoutLetter: workout.workoutLetter,
          workoutTitle: workout.workoutTitle,
          sets: validSets.map((s, idx) => ({
            setNumber: s.setNumber || idx + 1,
            weight: Number(s.weight) || 0,
            reps: Number(s.reps) || 0,
          })),
          maxWeight,
          totalVolume,
          notes: matchedEx.notes,
        });

        if (results.length >= limit) {
          break;
        }
      }
    }
  }

  return results;
}

function normalizeExerciseName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[«»""'']/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleDateString('uk-UA', {
      day: 'numeric',
      month: 'short',
      weekday: 'short',
    });
  } catch {
    return isoString;
  }
}

export function formatDateTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleString('uk-UA', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

// Body Measurements Storage
export function loadBodyMeasurements(): BodyMeasurement[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BODY_MEASUREMENTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // Sort descending by date (newest first)
      return parsed.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
    return [];
  } catch (e) {
    console.error('Failed to load body measurements', e);
    return [];
  }
}

export function saveBodyMeasurements(measurements: BodyMeasurement[]): void {
  try {
    const sorted = [...measurements].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    localStorage.setItem(STORAGE_KEYS.BODY_MEASUREMENTS, JSON.stringify(sorted));
  } catch (e) {
    console.error('Failed to save body measurements', e);
  }
}

// Export data to JSON file
export function exportDataAsJSON(): void {
  const data = {
    version: 2,
    exportedAt: new Date().toISOString(),
    history: loadHistory(),
    bodyMeasurements: loadBodyMeasurements(),
    currentLetter: loadCurrentLetter(),
    activeDraft: loadActiveDraft(),
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gym-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Import data from JSON file
export function importDataFromJSON(file: File): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text);
        if (parsed && Array.isArray(parsed.history)) {
          saveHistory(parsed.history);
          if (Array.isArray(parsed.bodyMeasurements)) {
            saveBodyMeasurements(parsed.bodyMeasurements);
          }
          if (parsed.currentLetter) {
            saveCurrentLetter(parsed.currentLetter);
          }
          if (parsed.activeDraft) {
            saveActiveDraft(parsed.activeDraft);
          }
          resolve(true);
        } else {
          alert('Невірний формат файлу резервної копії!');
          resolve(false);
        }
      } catch (err) {
        alert('Помилка читання JSON файлу');
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Помилка завантаження файлу'));
    reader.readAsText(file);
  });
}

export function generateSampleMeasurements(): BodyMeasurement[] {
  const now = new Date();
  const daysAgo = (d: number) => {
    const dt = new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
    return dt.toISOString().slice(0, 10);
  };

  return [
    {
      id: 'meas-1',
      date: daysAgo(0),
      weightKg: 80.2,
      bodyFatPercent: 15.8,
      musclePercent: 43.1,
      waistCm: 81.0,
      chestCm: 104.5,
      hipsCm: 97.0,
      bicepCm: 38.0,
      thighCm: 58.5,
      calvesCm: 38.5,
      shouldersCm: 122.0,
      notes: 'Поточний стан, відчувається приріст сили та рельєф',
    },
    {
      id: 'meas-2',
      date: daysAgo(14),
      weightKg: 81.0,
      bodyFatPercent: 16.5,
      musclePercent: 42.4,
      waistCm: 82.5,
      chestCm: 103.5,
      hipsCm: 97.5,
      bicepCm: 37.5,
      thighCm: 58.0,
      calvesCm: 38.2,
      shouldersCm: 121.0,
      notes: 'Середина другого циклу тренувань',
    },
    {
      id: 'meas-3',
      date: daysAgo(28),
      weightKg: 81.8,
      bodyFatPercent: 17.3,
      musclePercent: 41.8,
      waistCm: 83.5,
      chestCm: 102.5,
      hipsCm: 98.0,
      bicepCm: 37.0,
      thighCm: 57.5,
      calvesCm: 38.0,
      shouldersCm: 120.0,
      notes: 'Початок програми A-E, стартові виміри',
    },
  ];
}

// Generate demo history if user wants to populate initial 3 training days
export function generateSampleHistory(): CompletedWorkout[] {
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString();

  return [
    {
      id: 'demo-1',
      workoutLetter: 'E',
      workoutTitle: 'Тренування E — Збалансоване тренування всього тіла',
      date: daysAgo(2),
      durationMinutes: 52,
      totalCompletedSets: 21,
      totalVolumeKg: 11400,
      exercises: [
        {
          exerciseId: 'leg-press',
          exerciseName: 'Жим ногами',
          sets: [
            { setNumber: 1, weight: 140, reps: 15, completed: true },
            { setNumber: 2, weight: 150, reps: 12, completed: true },
          ],
        },
        {
          exerciseId: 'leg-curls',
          exerciseName: 'Згинання ніг',
          sets: [
            { setNumber: 1, weight: 45, reps: 15, completed: true },
            { setNumber: 2, weight: 50, reps: 12, completed: true },
          ],
        },
        {
          exerciseId: 'hip-abduction',
          exerciseName: 'Розведення ніг у тренажері',
          sets: [
            { setNumber: 1, weight: 55, reps: 20, completed: true },
            { setNumber: 2, weight: 60, reps: 18, completed: true },
          ],
        },
        {
          exerciseId: 'hip-adduction',
          exerciseName: 'Зведення ніг у тренажері',
          sets: [
            { setNumber: 1, weight: 50, reps: 18, completed: true },
            { setNumber: 2, weight: 55, reps: 15, completed: true },
          ],
        },
        {
          exerciseId: 'incline-chest-press',
          exerciseName: 'Жим на верх грудей',
          sets: [
            { setNumber: 1, weight: 55, reps: 12, completed: true },
            { setNumber: 2, weight: 60, reps: 10, completed: true },
          ],
        },
      ],
    },
    {
      id: 'demo-2',
      workoutLetter: 'D',
      workoutTitle: 'Тренування D — Задня поверхня ніг, спина, груди, руки',
      date: daysAgo(5),
      durationMinutes: 58,
      totalCompletedSets: 22,
      totalVolumeKg: 10800,
      exercises: [
        {
          exerciseId: 'leg-curls',
          exerciseName: 'Згинання ніг у тренажері',
          sets: [
            { setNumber: 1, weight: 45, reps: 14, completed: true },
            { setNumber: 2, weight: 45, reps: 12, completed: true },
            { setNumber: 3, weight: 50, reps: 10, completed: true },
          ],
        },
        {
          exerciseId: 'hip-thrust',
          exerciseName: 'Сідничний місток',
          sets: [
            { setNumber: 1, weight: 70, reps: 15, completed: true },
            { setNumber: 2, weight: 75, reps: 12, completed: true },
          ],
        },
        {
          exerciseId: 'mid-chest-press',
          exerciseName: 'Жим на середину грудей',
          sets: [
            { setNumber: 1, weight: 60, reps: 12, completed: true },
            { setNumber: 2, weight: 65, reps: 10, completed: true },
            { setNumber: 3, weight: 65, reps: 10, completed: true },
          ],
        },
        {
          exerciseId: 'lat-pulldown',
          exerciseName: 'Вертикальна тяга до грудей',
          sets: [
            { setNumber: 1, weight: 55, reps: 12, completed: true },
            { setNumber: 2, weight: 60, reps: 10, completed: true },
            { setNumber: 3, weight: 60, reps: 10, completed: true },
          ],
        },
      ],
    },
    {
      id: 'demo-3',
      workoutLetter: 'C',
      workoutTitle: 'Тренування C — Ноги, груди, спина, плечі',
      date: daysAgo(8),
      durationMinutes: 55,
      totalCompletedSets: 20,
      totalVolumeKg: 12500,
      exercises: [
        {
          exerciseId: 'leg-press',
          exerciseName: 'Жим ногами',
          sets: [
            { setNumber: 1, weight: 130, reps: 12, completed: true },
            { setNumber: 2, weight: 140, reps: 12, completed: true },
            { setNumber: 3, weight: 150, reps: 11, completed: true },
          ],
        },
        {
          exerciseId: 'incline-chest-press',
          exerciseName: 'Жим на верх грудей',
          sets: [
            { setNumber: 1, weight: 50, reps: 12, completed: true },
            { setNumber: 2, weight: 55, reps: 11, completed: true },
            { setNumber: 3, weight: 55, reps: 10, completed: true },
          ],
        },
      ],
    },
  ];
}
