export type Language = 'uk' | 'en';

export type MuscleGroup = 'legs' | 'chest' | 'back' | 'shoulders' | 'arms' | 'core';

export interface ExerciseDefinition {
  id: string;
  name: string;
  nameEn?: string;
  muscleGroup?: MuscleGroup;
  target: string; // e.g. "3 × 10–12"
  defaultSets: number;
  defaultReps: string;
  notesPlaceholder?: string;
}

export interface WorkoutDefinition {
  id: string; // 'A', 'B', 'C', 'D', 'E'
  letter: string;
  title: string;
  titleEn?: string;
  subtitle: string;
  subtitleEn?: string;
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

export interface BodyMeasurement {
  id: string;
  date: string; // ISO string or YYYY-MM-DD
  weightKg: number;
  bodyFatPercent?: number;
  musclePercent?: number;
  waistCm?: number; // талія
  chestCm?: number; // груди
  hipsCm?: number; // стегна / сідниці
  bicepCm?: number; // біцепс
  thighCm?: number; // стегно (нога)
  calvesCm?: number; // литки
  shouldersCm?: number; // плечі
  notes?: string;
}

export type ActiveTab = 'workout' | 'dashboard';
