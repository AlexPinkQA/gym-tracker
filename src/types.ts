export interface ExerciseDefinition {
  id: string;
  name: string;
  target: string; // e.g. "3 × 10–12"
  defaultSets: number;
  defaultReps: string;
  imageUrl?: string;
  imageAlt?: string;
  notesPlaceholder?: string;
}

export interface WorkoutDefinition {
  id: string; // 'A', 'B', 'C', 'D', 'E'
  letter: string;
  title: string;
  subtitle: string;
  exercises: ExerciseDefinition[];
}

export interface CompletedSet {
  setNumber: number;
  weight: number; // in kg
  reps: number;
  completed: boolean;
}

export interface CompletedExercise {
  exerciseId: string;
  exerciseName: string;
  sets: CompletedSet[];
  notes?: string;
}

export interface CompletedWorkout {
  id: string;
  workoutLetter: string; // 'A' | 'B' | 'C' | 'D' | 'E'
  workoutTitle: string;
  date: string; // ISO date string
  durationMinutes?: number;
  notes?: string;
  exercises: CompletedExercise[];
  totalVolumeKg: number;
  totalCompletedSets: number;
}

export interface ActiveWorkoutState {
  workoutLetter: string; // 'A' | 'B' | 'C' | 'D' | 'E'
  startedAt: string; // ISO string
  exercises: {
    [exerciseId: string]: {
      sets: {
        weight: number | string;
        reps: number | string;
        completed: boolean;
      }[];
      notes: string;
    };
  };
}
