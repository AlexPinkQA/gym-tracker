import React, { useState, useMemo } from 'react';
import {
  CompletedWorkout,
  BodyMeasurement,
  Language,
  MuscleGroup,
} from '../types';
import { WORKOUT_PROGRAM } from '../data/workoutProgram';
import { formatDate, generateSampleMeasurements } from '../utils/storage';
import { t, MUSCLE_GROUPS_I18N } from '../utils/i18n';
import {
  TrendingUp,
  Scale,
  Percent,
  Activity,
  Plus,
  Trash2,
  Calendar,
  Sparkles,
  Trophy,
  Dumbbell,
  Layers,
  Search,
} from 'lucide-react';

interface DashboardViewProps {
  history: CompletedWorkout[];
  measurements: BodyMeasurement[];
  lang: Language;
  onSaveMeasurements: (measurements: BodyMeasurement[]) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  history,
  measurements,
  lang,
  onSaveMeasurements,
}) => {
  const [activeTab, setActiveTab] = useState<'body' | 'exercises' | 'muscles'>('body');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [exerciseSearch, setExerciseSearch] = useState('');

  // Form state for new body measurement
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formWeight, setFormWeight] = useState('');
  const [formFat, setFormFat] = useState('');
  const [formMuscle, setFormMuscle] = useState('');
  const [formWaist, setFormWaist] = useState('');
  const [formChest, setFormChest] = useState('');
  const [formHips, setFormHips] = useState('');
  const [formBicep, setFormBicep] = useState('');
  const [formThigh, setFormThigh] = useState('');
  const [formCalves, setFormCalves] = useState('');
  const [formShoulders, setFormShoulders] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Build a complete unique catalog of all program exercises with their muscle groups and workout letters
  const allProgramExercises = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        name: string;
        nameEn?: string;
        muscleGroup: MuscleGroup;
        workoutLetters: string[];
      }
    >();

    WORKOUT_PROGRAM.forEach((w) => {
      w.exercises.forEach((ex) => {
        const key = ex.name.toLowerCase().trim();
        const existing = map.get(key);
        if (existing) {
          if (!existing.workoutLetters.includes(w.letter)) {
            existing.workoutLetters.push(w.letter);
          }
        } else {
          map.set(key, {
            id: ex.id,
            name: ex.name,
            nameEn: ex.nameEn,
            muscleGroup: ex.muscleGroup || 'legs',
            workoutLetters: [w.letter],
          });
        }
      });
    });

    return Array.from(map.values());
  }, []);

  const [selectedExerciseKey, setSelectedExerciseKey] = useState<string>(
    allProgramExercises[0]?.name.toLowerCase().trim() || 'жим ногами'
  );

  // Latest and previous measurements for delta calculation
  const latestMeas = measurements[0] || null;
  const prevMeas = measurements[1] || null;

  const weightDelta =
    latestMeas && prevMeas ? +(latestMeas.weightKg - prevMeas.weightKg).toFixed(1) : null;

  const fatDelta =
    latestMeas?.bodyFatPercent && prevMeas?.bodyFatPercent
      ? +(latestMeas.bodyFatPercent - prevMeas.bodyFatPercent).toFixed(1)
      : null;

  const muscleDelta =
    latestMeas?.musclePercent && prevMeas?.musclePercent
      ? +(latestMeas.musclePercent - prevMeas.musclePercent).toFixed(1)
      : null;

  // Handle adding measurement
  const handleAddMeasurement = (e: React.FormEvent) => {
    e.preventDefault();
    const weight = parseFloat(formWeight);
    if (isNaN(weight) || weight <= 0) {
      alert(lang === 'en' ? 'Please enter a valid body weight in kg' : 'Будь ласка, введіть коректну вагу тіла в кг');
      return;
    }

    const newEntry: BodyMeasurement = {
      id: 'meas-' + Date.now(),
      date: formDate || new Date().toISOString().slice(0, 10),
      weightKg: weight,
      bodyFatPercent: formFat ? parseFloat(formFat) : undefined,
      musclePercent: formMuscle ? parseFloat(formMuscle) : undefined,
      waistCm: formWaist ? parseFloat(formWaist) : undefined,
      chestCm: formChest ? parseFloat(formChest) : undefined,
      hipsCm: formHips ? parseFloat(formHips) : undefined,
      bicepCm: formBicep ? parseFloat(formBicep) : undefined,
      thighCm: formThigh ? parseFloat(formThigh) : undefined,
      calvesCm: formCalves ? parseFloat(formCalves) : undefined,
      shouldersCm: formShoulders ? parseFloat(formShoulders) : undefined,
      notes: formNotes.trim() || undefined,
    };

    const updated = [newEntry, ...measurements];
    onSaveMeasurements(updated);

    // Reset form and close
    setFormWeight('');
    setFormFat('');
    setFormMuscle('');
    setFormWaist('');
    setFormChest('');
    setFormHips('');
    setFormBicep('');
    setFormThigh('');
    setFormCalves('');
    setFormShoulders('');
    setFormNotes('');
    setIsAddModalOpen(false);
  };

  const handleDeleteMeasurement = (id: string) => {
    if (window.confirm(t('deleteMeasurementConfirm', lang))) {
      const updated = measurements.filter((m) => m.id !== id);
      onSaveMeasurements(updated);
    }
  };

  const handleLoadSampleMeas = () => {
    const samples = generateSampleMeasurements();
    onSaveMeasurements(samples);
  };

  // Pre-calculate stats for all exercises to show in cards
  const allExercisesStats = useMemo(() => {
    const reversed = [...history].reverse();
    const statsMap = new Map<
      string,
      {
        prWeight: number;
        sessionsCount: number;
        lastWeight: number;
        lastReps: number;
        weightGain: number;
      }
    >();

    allProgramExercises.forEach((ex) => {
      const norm = ex.name.toLowerCase().trim();
      const sessions: { maxWeight: number; sets: { weight: number; reps: number }[] }[] = [];

      reversed.forEach((w) => {
        const match = w.exercises.find(
          (item) => item.exerciseName.toLowerCase().trim() === norm
        );
        if (match && match.sets) {
          const valids = match.sets
            .filter((s) => s.completed || s.weight > 0 || s.reps > 0)
            .map((s) => ({ weight: Number(s.weight) || 0, reps: Number(s.reps) || 0 }));
          if (valids.length > 0) {
            const maxW = Math.max(...valids.map((s) => s.weight));
            sessions.push({ maxWeight: maxW, sets: valids });
          }
        }
      });

      if (sessions.length > 0) {
        const pr = Math.max(...sessions.map((s) => s.maxWeight));
        const firstSession = sessions[0];
        const latestSession = sessions[sessions.length - 1];
        const lastSet = latestSession.sets[latestSession.sets.length - 1] || { weight: 0, reps: 0 };
        const gain = +(latestSession.maxWeight - firstSession.maxWeight).toFixed(1);

        statsMap.set(norm, {
          prWeight: pr,
          sessionsCount: sessions.length,
          lastWeight: lastSet.weight,
          lastReps: lastSet.reps,
          weightGain: gain,
        });
      } else {
        statsMap.set(norm, {
          prWeight: 0,
          sessionsCount: 0,
          lastWeight: 0,
          lastReps: 0,
          weightGain: 0,
        });
      }
    });

    return statsMap;
  }, [allProgramExercises, history]);

  // Selected exercise detail history
  const selectedExerciseObj = useMemo(() => {
    return (
      allProgramExercises.find(
        (ex) => ex.name.toLowerCase().trim() === selectedExerciseKey
      ) || allProgramExercises[0]
    );
  }, [allProgramExercises, selectedExerciseKey]);

  const exerciseHistoryData = useMemo(() => {
    if (!selectedExerciseObj) return [];
    const sessions: {
      date: string;
      workoutLetter: string;
      sets: { weight: number; reps: number }[];
      maxWeight: number;
      volume: number;
    }[] = [];

    const reversedHistory = [...history].reverse();
    const targetName = selectedExerciseObj.name.toLowerCase().trim();

    reversedHistory.forEach((w) => {
      const matched = w.exercises.find(
        (ex) => ex.exerciseName.toLowerCase().trim() === targetName
      );

      if (matched && matched.sets && matched.sets.length > 0) {
        const validSets = matched.sets
          .filter((s) => s.completed || s.weight > 0 || s.reps > 0)
          .map((s) => ({
            weight: Number(s.weight) || 0,
            reps: Number(s.reps) || 0,
          }));

        if (validSets.length > 0) {
          const maxWeight = Math.max(...validSets.map((s) => s.weight));
          const volume = validSets.reduce((acc, s) => acc + s.weight * s.reps, 0);
          sessions.push({
            date: w.date,
            workoutLetter: w.workoutLetter,
            sets: validSets,
            maxWeight,
            volume,
          });
        }
      }
    });

    return sessions;
  }, [history, selectedExerciseObj]);

  const selectedExercisePR = useMemo(() => {
    if (exerciseHistoryData.length === 0) return null;
    let maxWeight = 0;
    let maxVolume = 0;
    exerciseHistoryData.forEach((s) => {
      if (s.maxWeight > maxWeight) maxWeight = s.maxWeight;
      if (s.volume > maxVolume) maxVolume = s.volume;
    });
    const latest = exerciseHistoryData[exerciseHistoryData.length - 1];
    const initial = exerciseHistoryData[0];
    const weightGain = +(latest.maxWeight - initial.maxWeight).toFixed(1);

    return {
      maxWeight,
      maxVolume,
      totalSessions: exerciseHistoryData.length,
      latest,
      initial,
      weightGain,
    };
  }, [exerciseHistoryData]);

  // Muscle Groups volume aggregation
  const muscleGroupsAnalytics = useMemo(() => {
    const groups: Record<
      MuscleGroup,
      {
        totalVolume: number;
        exercisesCount: number;
        sessionsCount: number;
        progressionByWorkout: { date: string; volume: number }[];
      }
    > = {
      legs: { totalVolume: 0, exercisesCount: 0, sessionsCount: 0, progressionByWorkout: [] },
      chest: { totalVolume: 0, exercisesCount: 0, sessionsCount: 0, progressionByWorkout: [] },
      back: { totalVolume: 0, exercisesCount: 0, sessionsCount: 0, progressionByWorkout: [] },
      shoulders: { totalVolume: 0, exercisesCount: 0, sessionsCount: 0, progressionByWorkout: [] },
      arms: { totalVolume: 0, exercisesCount: 0, sessionsCount: 0, progressionByWorkout: [] },
      core: { totalVolume: 0, exercisesCount: 0, sessionsCount: 0, progressionByWorkout: [] },
    };

    // Count defined exercises
    allProgramExercises.forEach((ex) => {
      if (groups[ex.muscleGroup]) {
        groups[ex.muscleGroup].exercisesCount += 1;
      }
    });

    // Sum volume across all workouts
    let grandTotalVolume = 0;
    const reversed = [...history].reverse();

    reversed.forEach((w) => {
      const workoutGroupVolume: Record<MuscleGroup, number> = {
        legs: 0,
        chest: 0,
        back: 0,
        shoulders: 0,
        arms: 0,
        core: 0,
      };

      w.exercises.forEach((ex) => {
        const foundDef = allProgramExercises.find(
          (p) => p.name.toLowerCase().trim() === ex.exerciseName.toLowerCase().trim()
        );
        const group = foundDef ? foundDef.muscleGroup : 'legs';
        const exVol = ex.sets.reduce((sum, s) => {
          if (s.completed || s.weight > 0 || s.reps > 0) {
            return sum + (Number(s.weight) || 0) * (Number(s.reps) || 0);
          }
          return sum;
        }, 0);

        if (exVol > 0) {
          workoutGroupVolume[group] += exVol;
          groups[group].totalVolume += exVol;
          groups[group].sessionsCount += 1;
          grandTotalVolume += exVol;
        }
      });

      (Object.keys(workoutGroupVolume) as MuscleGroup[]).forEach((grp) => {
        if (workoutGroupVolume[grp] > 0) {
          groups[grp].progressionByWorkout.push({
            date: formatDate(w.date),
            volume: workoutGroupVolume[grp],
          });
        }
      });
    });

    return {
      groups,
      grandTotalVolume,
    };
  }, [allProgramExercises, history]);

  // Filtered exercises list for the "all exercises" view
  const filteredExercises = useMemo(() => {
    if (!exerciseSearch.trim()) return allProgramExercises;
    const q = exerciseSearch.toLowerCase().trim();
    return allProgramExercises.filter((ex) => {
      const nameUk = ex.name.toLowerCase();
      const nameEn = (ex.nameEn || '').toLowerCase();
      const groupName = (MUSCLE_GROUPS_I18N[ex.muscleGroup]?.[lang] || '').toLowerCase();
      return nameUk.includes(q) || nameEn.includes(q) || groupName.includes(q);
    });
  }, [allProgramExercises, exerciseSearch, lang]);

  // Reusable SVG line chart component
  const renderLineChart = (
    data: { label: string; value: number }[],
    unit: string,
    strokeColor = '#10b981',
    fillGradient = 'emerald',
    height = 180
  ) => {
    if (data.length < 2) {
      return (
        <div className="flex flex-col items-center justify-center py-8 text-center text-slate-500">
          <Activity className="h-6 w-6 mb-1 text-slate-600" />
          <p className="text-xs">
            {lang === 'en'
              ? 'Minimum 2 records needed for chart'
              : 'Потрібно мінімум 2 записи для побудови графіка'}
          </p>
        </div>
      );
    }

    const width = 450;
    const padding = 28;

    const values = data.map((d) => d.value);
    const minVal = Math.floor(Math.min(...values) * 0.98);
    const maxVal = Math.ceil(Math.max(...values) * 1.02);
    const range = maxVal - minVal || 1;

    const points = data.map((d, i) => {
      const x = padding + (i / (data.length - 1)) * (width - padding * 2);
      const y = height - padding - ((d.value - minVal) / range) * (height - padding * 2);
      return { x, y, ...d };
    });

    const pathD = points.reduce(
      (acc, pt, i) => (i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`),
      ''
    );

    const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

    return (
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[320px] h-auto overflow-visible">
          <defs>
            <linearGradient id={`grad-${fillGradient}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.35" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.5, 1].map((ratio, idx) => {
            const y = height - padding - ratio * (height - padding * 2);
            const val = (minVal + ratio * range).toFixed(1);
            return (
              <g key={idx}>
                <line
                  x1={padding}
                  y1={y}
                  x2={width - padding}
                  y2={y}
                  stroke="#334155"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text x={padding - 6} y={y + 3} fill="#94a3b8" fontSize="9" textAnchor="end">
                  {val}
                </text>
              </g>
            );
          })}

          <path d={areaD} fill={`url(#grad-${fillGradient})`} />
          <path
            d={pathD}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map((pt, idx) => (
            <g key={idx}>
              <circle cx={pt.x} cy={pt.y} r="4" fill="#0f172a" stroke={strokeColor} strokeWidth="2" />
              <text x={pt.x} y={pt.y - 8} fill="#f8fafc" fontSize="10" fontWeight="bold" textAnchor="middle">
                {pt.value}
                <tspan fontSize="8" fill="#94a3b8"> {unit}</tspan>
              </text>
              <text x={pt.x} y={height - padding + 14} fill="#94a3b8" fontSize="9" textAnchor="middle">
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  // Prepare chronological body datasets
  const chronMeasurements = useMemo(() => [...measurements].reverse(), [measurements]);

  const weightChartData = useMemo(() => {
    return chronMeasurements
      .filter((m) => m.weightKg > 0)
      .map((m) => ({
        label: m.date.length > 5 ? m.date.slice(5) : m.date,
        value: m.weightKg,
      }));
  }, [chronMeasurements]);

  const fatChartData = useMemo(() => {
    return chronMeasurements
      .filter((m) => m.bodyFatPercent !== undefined && m.bodyFatPercent > 0)
      .map((m) => ({
        label: m.date.length > 5 ? m.date.slice(5) : m.date,
        value: m.bodyFatPercent!,
      }));
  }, [chronMeasurements]);

  const muscleChartData = useMemo(() => {
    return chronMeasurements
      .filter((m) => m.musclePercent !== undefined && m.musclePercent > 0)
      .map((m) => ({
        label: m.date.length > 5 ? m.date.slice(5) : m.date,
        value: m.musclePercent!,
      }));
  }, [chronMeasurements]);

  return (
    <div className="space-y-6">
      {/* Top Header & Tab Navigation */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 rounded-3xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
        <div>
          <div className="flex items-center gap-2.5">
            <TrendingUp className="h-6 w-6 text-emerald-400" />
            <h2 className="text-xl font-bold tracking-tight text-white">{t('dashboardTitle', lang)}</h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">{t('dashboardSubtitle', lang)}</p>
        </div>

        {/* Section switcher pills: Body, All Exercises, Muscle Groups */}
        <div className="w-full sm:w-auto grid grid-cols-3 sm:flex rounded-2xl bg-slate-950 p-1 border border-slate-800">
          <button
            onClick={() => setActiveTab('body')}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl px-2 sm:px-3.5 py-2 text-[11px] sm:text-xs font-bold transition ${
              activeTab === 'body'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Scale className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span className="truncate">{lang === 'uk' ? 'Склад тіла' : 'Body'}</span>
          </button>
          <button
            onClick={() => setActiveTab('exercises')}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl px-2 sm:px-3.5 py-2 text-[11px] sm:text-xs font-bold transition ${
              activeTab === 'exercises'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Dumbbell className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span className="truncate">{lang === 'uk' ? 'Вправи' : 'Exercises'}</span>
          </button>
          <button
            onClick={() => setActiveTab('muscles')}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl px-2 sm:px-3.5 py-2 text-[11px] sm:text-xs font-bold transition ${
              activeTab === 'muscles'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span className="truncate">{lang === 'uk' ? 'Мʼязи' : 'Muscles'}</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* SECTION 1: BODY MEASUREMENTS & COMPOSITION (ALL 3 CHARTS) */}
      {/* ========================================================= */}
      {activeTab === 'body' && (
        <div className="space-y-6">
          {/* Top KPI Cards: Вага, Жир, Мʼязи */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Вага Card */}
            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t('bodyWeight', lang)}
                </span>
                <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-400">
                  <Scale className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">
                  {latestMeas ? `${latestMeas.weightKg}` : '—'}
                </span>
                <span className="text-sm font-semibold text-slate-400">{t('kg', lang)}</span>
                {weightDelta !== null && (
                  <span
                    className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full ${
                      weightDelta < 0
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : weightDelta > 0
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {weightDelta > 0 ? `+${weightDelta}` : weightDelta} {t('kg', lang)}
                  </span>
                )}
              </div>
              <div className="mt-2 text-[11px] text-slate-500">
                {latestMeas ? `${t('lastMeasurement', lang)}: ${formatDate(latestMeas.date)}` : t('noRecords', lang)}
              </div>
            </div>

            {/* % Жиру Card */}
            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t('bodyFat', lang)}
                </span>
                <div className="rounded-xl bg-amber-500/10 p-2 text-amber-400">
                  <Percent className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">
                  {latestMeas?.bodyFatPercent ? `${latestMeas.bodyFatPercent}` : '—'}
                </span>
                <span className="text-sm font-semibold text-slate-400">%</span>
                {fatDelta !== null && (
                  <span
                    className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full ${
                      fatDelta < 0
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : fatDelta > 0
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {fatDelta > 0 ? `+${fatDelta}` : fatDelta}%
                  </span>
                )}
              </div>
              <div className="mt-2 text-[11px] text-slate-500">
                {latestMeas?.bodyFatPercent ? (lang === 'en' ? 'Target: lean physique' : 'Ціль: підтримання рельєфу') : t('noRecords', lang)}
              </div>
            </div>

            {/* % Мʼязів Card */}
            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t('muscleMass', lang)}
                </span>
                <div className="rounded-xl bg-cyan-500/10 p-2 text-cyan-400">
                  <Activity className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">
                  {latestMeas?.musclePercent ? `${latestMeas.musclePercent}` : '—'}
                </span>
                <span className="text-sm font-semibold text-slate-400">%</span>
                {muscleDelta !== null && (
                  <span
                    className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full ${
                      muscleDelta > 0
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : muscleDelta < 0
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {muscleDelta > 0 ? `+${muscleDelta}` : muscleDelta}%
                  </span>
                )}
              </div>
              <div className="mt-2 text-[11px] text-slate-500">
                {latestMeas?.musclePercent ? (lang === 'en' ? 'Skeletal muscle mass' : 'Суха мʼязова маса') : t('noRecords', lang)}
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition active:scale-95"
            >
              <Plus className="h-5 w-5" />
              <span>{t('recordNewMeasurement', lang)}</span>
            </button>

            {measurements.length === 0 && (
              <button
                onClick={handleLoadSampleMeas}
                className="flex items-center gap-2 rounded-2xl bg-slate-800 hover:bg-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-300 transition"
              >
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span>{t('loadSampleMeasurements', lang)}</span>
              </button>
            )}
          </div>

          {/* ALL 3 BODY COMPOSITION CHARTS SIMULTANEOUSLY */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">{t('bodyCompositionTrends', lang)}</h3>
                <p className="text-xs text-slate-400">
                  {lang === 'en'
                    ? 'Simultaneous trends for weight, body fat %, and muscle mass %'
                    : 'Одночасне відображення динаміки ваги, % жиру та % мʼязів'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Chart 1: Weight */}
              <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Scale className="h-4 w-4 text-emerald-400" />
                    <h4 className="text-xs font-bold text-white uppercase">{t('bodyWeight', lang)} ({t('kg', lang)})</h4>
                  </div>
                  {weightDelta !== null && (
                    <span className="text-[11px] font-bold text-emerald-400">
                      {weightDelta > 0 ? `+${weightDelta}` : weightDelta} {t('kg', lang)}
                    </span>
                  )}
                </div>
                {renderLineChart(weightChartData, t('kg', lang), '#10b981', 'emerald', 160)}
              </div>

              {/* Chart 2: Body Fat % */}
              <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Percent className="h-4 w-4 text-amber-400" />
                    <h4 className="text-xs font-bold text-white uppercase">{t('bodyFat', lang)} (%)</h4>
                  </div>
                  {fatDelta !== null && (
                    <span className="text-[11px] font-bold text-amber-400">
                      {fatDelta > 0 ? `+${fatDelta}` : fatDelta}%
                    </span>
                  )}
                </div>
                {renderLineChart(fatChartData, '%', '#f59e0b', 'amber', 160)}
              </div>

              {/* Chart 3: Muscle % */}
              <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-cyan-400" />
                    <h4 className="text-xs font-bold text-white uppercase">{t('muscleMass', lang)} (%)</h4>
                  </div>
                  {muscleDelta !== null && (
                    <span className="text-[11px] font-bold text-cyan-400">
                      {muscleDelta > 0 ? `+${muscleDelta}` : muscleDelta}%
                    </span>
                  )}
                </div>
                {renderLineChart(muscleChartData, '%', '#06b6d4', 'cyan', 160)}
              </div>
            </div>
          </div>

          {/* Body Girth Measurements (Обхвати в см) */}
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-md space-y-4">
            <div>
              <h3 className="text-base font-bold text-white">{t('bodyMeasurementsGirths', lang)}</h3>
              <p className="text-xs text-slate-400">
                {lang === 'en'
                  ? 'Current girths and comparison with baseline measurement'
                  : 'Поточні показники та різниця з першим заміром'}
              </p>
            </div>

            {latestMeas ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {[
                  { key: 'waistCm', label: t('waist', lang), val: latestMeas.waistCm, unit: t('cm', lang) },
                  { key: 'chestCm', label: t('chest', lang), val: latestMeas.chestCm, unit: t('cm', lang) },
                  { key: 'hipsCm', label: t('hips', lang), val: latestMeas.hipsCm, unit: t('cm', lang) },
                  { key: 'bicepCm', label: t('bicep', lang), val: latestMeas.bicepCm, unit: t('cm', lang) },
                  { key: 'thighCm', label: t('thigh', lang), val: latestMeas.thighCm, unit: t('cm', lang) },
                  { key: 'calvesCm', label: t('calves', lang), val: latestMeas.calvesCm, unit: t('cm', lang) },
                  { key: 'shouldersCm', label: t('shoulders', lang), val: latestMeas.shouldersCm, unit: t('cm', lang) },
                ].map((item) => {
                  const oldestWithMetric = [...measurements]
                    .reverse()
                    .find((m) => (m as any)[item.key] !== undefined);
                  const oldestVal = oldestWithMetric ? (oldestWithMetric as any)[item.key] : null;
                  const delta =
                    item.val !== undefined && oldestVal !== null && measurements.length > 1
                      ? +(item.val - oldestVal).toFixed(1)
                      : null;

                  return (
                    <div
                      key={item.key}
                      className="rounded-2xl bg-slate-950/70 border border-slate-800/80 p-3 flex flex-col justify-between"
                    >
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">
                        {item.label}
                      </span>
                      <div className="my-1.5 flex items-baseline gap-1">
                        <span className="text-xl font-extrabold text-white">
                          {item.val !== undefined ? item.val : '—'}
                        </span>
                        <span className="text-[10px] text-slate-500">{item.unit}</span>
                      </div>
                      {delta !== null ? (
                        <span
                          className={`text-[10px] font-bold ${
                            delta > 0 ? 'text-cyan-400' : delta < 0 ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        >
                          {delta > 0 ? `+${delta}` : delta} {t('cm', lang)}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-600">{t('baseLine', lang)}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500 text-sm">
                {lang === 'en'
                  ? 'No circumference records yet. Click "Log New Measurement" to begin.'
                  : 'Ще немає замірів обхватів. Натисніть «Записати новий замір», щоб додати перші виміри.'}
              </div>
            )}
          </div>

          {/* Measurements History Table */}
          {measurements.length > 0 && (
            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-md space-y-4">
              <h3 className="text-base font-bold text-white">{t('measurementsHistory', lang)}</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400 uppercase">
                    <tr>
                      <th className="py-2.5 px-3">{t('date', lang)}</th>
                      <th className="py-2.5 px-3">{t('bodyWeight', lang)}</th>
                      <th className="py-2.5 px-3">{t('bodyFat', lang)}</th>
                      <th className="py-2.5 px-3">{t('muscleMass', lang)}</th>
                      <th className="py-2.5 px-3">
                        {t('waist', lang)} / {t('chest', lang)} / {t('hips', lang)}
                      </th>
                      <th className="py-2.5 px-3">
                        {t('bicep', lang)} / {t('thigh', lang)}
                      </th>
                      <th className="py-2.5 px-3">{t('measurementNote', lang)}</th>
                      <th className="py-2.5 px-3 text-right">{t('actions', lang)}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-200">
                    {measurements.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-850/50 transition">
                        <td className="py-3 px-3 font-semibold text-white whitespace-nowrap">
                          {formatDate(m.date)}
                        </td>
                        <td className="py-3 px-3 font-bold text-emerald-400">
                          {m.weightKg} {t('kg', lang)}
                        </td>
                        <td className="py-3 px-3">{m.bodyFatPercent ? `${m.bodyFatPercent}%` : '—'}</td>
                        <td className="py-3 px-3">{m.musclePercent ? `${m.musclePercent}%` : '—'}</td>
                        <td className="py-3 px-3 text-slate-300">
                          {m.waistCm || '—'} / {m.chestCm || '—'} / {m.hipsCm || '—'} {t('cm', lang)}
                        </td>
                        <td className="py-3 px-3 text-slate-300">
                          {m.bicepCm || '—'} / {m.thighCm || '—'} {t('cm', lang)}
                        </td>
                        <td className="py-3 px-3 text-slate-400 max-w-xs truncate">{m.notes || '—'}</td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => handleDeleteMeasurement(m.id)}
                            className="rounded-lg p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-800 transition"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* SECTION 2: ALL EXERCISES LIST (NO DROPDOWN) + PROGRESSION */}
      {/* ========================================================= */}
      {activeTab === 'exercises' && (
        <div className="space-y-6">
          {/* Search and Header */}
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white">{t('allExercisesTitle', lang)}</h3>
                <p className="text-xs text-slate-400">{t('allExercisesSubtitle', lang)}</p>
              </div>

              {/* Search bar */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder={lang === 'en' ? 'Search exercises...' : 'Пошук вправи...'}
                  value={exerciseSearch}
                  onChange={(e) => setExerciseSearch(e.target.value)}
                  className="w-full rounded-2xl bg-slate-950 border border-slate-800 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Grid of ALL exercises */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto pr-1">
              {filteredExercises.map((ex) => {
                const normKey = ex.name.toLowerCase().trim();
                const isSelected = normKey === selectedExerciseKey;
                const stats = allExercisesStats.get(normKey);
                const displayName = lang === 'en' && ex.nameEn ? ex.nameEn : ex.name;
                const groupName = MUSCLE_GROUPS_I18N[ex.muscleGroup]?.[lang] || ex.muscleGroup;

                return (
                  <button
                    key={normKey}
                    type="button"
                    onClick={() => setSelectedExerciseKey(normKey)}
                    className={`rounded-2xl p-3.5 text-left transition-all border active:scale-98 ${
                      isSelected
                        ? 'bg-emerald-950/30 border-emerald-500 shadow-md shadow-emerald-500/10'
                        : 'bg-slate-950/70 border-slate-800/80 hover:bg-slate-800/50 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-white leading-tight line-clamp-1">
                        {displayName}
                      </span>
                      <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-300 shrink-0">
                        {ex.workoutLetters.join(', ')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 border border-slate-800">
                        {groupName}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {stats && stats.prWeight > 0 ? (
                          <>
                            <Trophy className="h-3 w-3 text-amber-400" />
                            <span className="font-mono font-bold text-emerald-400">
                              {stats.prWeight} {t('kg', lang)}
                            </span>
                          </>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Exercise Details & Charts */}
          {selectedExerciseObj && (
            <div className="space-y-6">
              {/* Stats overview cards for selected exercise */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {t('maxWeightPR', lang)}
                    </span>
                    <div className="rounded-xl bg-amber-500/10 p-2 text-amber-400">
                      <Trophy className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-white">
                      {selectedExercisePR ? selectedExercisePR.maxWeight : '—'}
                    </span>
                    <span className="text-sm font-semibold text-slate-400">{t('kg', lang)}</span>
                  </div>
                  <div className="mt-2 text-[11px] text-slate-500">{t('maxLiftedWeight', lang)}</div>
                </div>

                <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {t('weightGain', lang)}
                    </span>
                    <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-400">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-white">
                      {selectedExercisePR && selectedExercisePR.totalSessions > 1
                        ? `${selectedExercisePR.weightGain > 0 ? '+' : ''}${selectedExercisePR.weightGain}`
                        : '0'}
                    </span>
                    <span className="text-sm font-semibold text-slate-400">{t('kg', lang)}</span>
                  </div>
                  <div className="mt-2 text-[11px] text-slate-500">{t('sinceFirstTime', lang)}</div>
                </div>

                <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {t('maxVolume', lang)}
                    </span>
                    <div className="rounded-xl bg-cyan-500/10 p-2 text-cyan-400">
                      <Activity className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-white">
                      {selectedExercisePR ? selectedExercisePR.maxVolume : '—'}
                    </span>
                    <span className="text-sm font-semibold text-slate-400">{t('kg', lang)}</span>
                  </div>
                  <div className="mt-2 text-[11px] text-slate-500">{t('volumePerWorkout', lang)}</div>
                </div>

                <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {t('totalSessions', lang)}
                    </span>
                    <div className="rounded-xl bg-teal-500/10 p-2 text-teal-400">
                      <Calendar className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-white">
                      {selectedExercisePR ? selectedExercisePR.totalSessions : '0'}
                    </span>
                  </div>
                  <div className="mt-2 text-[11px] text-slate-500">{t('inHistory', lang)}</div>
                </div>
              </div>

              {/* Progression Chart */}
              <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-md space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white">
                    {t('progressionChart', lang)}: {lang === 'en' && selectedExerciseObj.nameEn ? selectedExerciseObj.nameEn : selectedExerciseObj.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {lang === 'en' ? 'Max working weight (kg) per completed session' : 'Максимальна робоча вага (кг) по кожному тренуванню'}
                  </p>
                </div>

                {renderLineChart(
                  exerciseHistoryData.map((s) => ({
                    label: formatDate(s.date),
                    value: s.maxWeight,
                  })),
                  t('kg', lang),
                  '#10b981',
                  'emerald',
                  200
                )}
              </div>

              {/* Exercise Session Details History */}
              <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-md space-y-4">
                <h3 className="text-base font-bold text-white">
                  {t('exerciseSessionHistory', lang)}: «{lang === 'en' && selectedExerciseObj.nameEn ? selectedExerciseObj.nameEn : selectedExerciseObj.name}»
                </h3>

                {exerciseHistoryData.length > 0 ? (
                  <div className="space-y-3">
                    {[...exerciseHistoryData].reverse().map((session, sIdx) => (
                      <div
                        key={sIdx}
                        className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-lg bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-400">
                              {lang === 'en' ? 'Day ' : 'День '} {session.workoutLetter}
                            </span>
                            <span className="text-sm font-bold text-white">
                              {formatDate(session.date)}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {session.sets.map((set, setIdx) => (
                              <span
                                key={setIdx}
                                className="inline-flex items-center rounded-xl bg-slate-800/90 border border-slate-700/60 px-3 py-1 text-xs font-semibold text-slate-200"
                              >
                                <span className="text-emerald-400 font-bold mr-1">
                                  {set.weight} {t('kg', lang)}
                                </span>
                                <span className="text-slate-400">×</span>
                                <span className="ml-1 text-slate-300 font-bold">
                                  {set.reps} {lang === 'en' ? 'reps' : 'повт'}
                                </span>
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="text-right sm:border-l sm:border-slate-800 sm:pl-4">
                          <div className="text-xs text-slate-400">{t('volumePerWorkout', lang)}</div>
                          <div className="text-sm font-extrabold text-cyan-400">
                            {session.volume} {t('kg', lang)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-slate-500 text-sm">
                    {t('noSessionsForExercise', lang)}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* SECTION 3: MUSCLE GROUPS DASHBOARD (VOLUME & PROGRESS)    */}
      {/* ========================================================= */}
      {activeTab === 'muscles' && (
        <div className="space-y-6">
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-md space-y-4">
            <div>
              <h3 className="text-base font-bold text-white">{t('muscleGroupAnalytics', lang)}</h3>
              <p className="text-xs text-slate-400">{t('muscleGroupSubtitle', lang)}</p>
            </div>

            {/* Muscle groups breakdown cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(
                [
                  { key: 'legs', color: '#10b981', gradient: 'emerald' },
                  { key: 'chest', color: '#38bdf8', gradient: 'sky' },
                  { key: 'back', color: '#818cf8', gradient: 'indigo' },
                  { key: 'shoulders', color: '#f59e0b', gradient: 'amber' },
                  { key: 'arms', color: '#ec4899', gradient: 'pink' },
                  { key: 'core', color: '#a855f7', gradient: 'purple' },
                ] as { key: MuscleGroup; color: string; gradient: string }[]
              ).map((item) => {
                const groupData = muscleGroupsAnalytics.groups[item.key];
                const share =
                  muscleGroupsAnalytics.grandTotalVolume > 0
                    ? Math.round((groupData.totalVolume / muscleGroupsAnalytics.grandTotalVolume) * 100)
                    : 0;

                const groupTitle = MUSCLE_GROUPS_I18N[item.key]?.[lang] || item.key;

                return (
                  <div
                    key={item.key}
                    className="rounded-3xl bg-slate-950/80 border border-slate-800 p-5 shadow-md flex flex-col justify-between space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <h4 className="text-sm font-extrabold text-white uppercase">{groupTitle}</h4>
                      </div>
                      <span className="text-xs font-bold text-slate-400">{share}%</span>
                    </div>

                    <div>
                      <div className="text-[11px] text-slate-400 uppercase font-semibold">
                        {t('totalVolumeByGroup', lang)}
                      </div>
                      <div className="text-2xl font-black text-white mt-1">
                        {groupData.totalVolume.toLocaleString()} <span className="text-xs font-normal text-slate-400">{t('kg', lang)}</span>
                      </div>
                    </div>

                    {/* Progress bar of volume share */}
                    <div className="space-y-1">
                      <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${share}%`, backgroundColor: item.color }}
                        />
                      </div>
                    </div>

                    {/* Mini trendline if sessions exist */}
                    {groupData.progressionByWorkout.length >= 2 ? (
                      <div className="pt-2 border-t border-slate-900">
                        <div className="text-[10px] text-slate-500 mb-1">{t('trend', lang)}:</div>
                        {renderLineChart(
                          groupData.progressionByWorkout.map((p) => ({
                            label: p.date,
                            value: p.volume,
                          })),
                          t('kg', lang),
                          item.color,
                          item.gradient,
                          120
                        )}
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-slate-900 text-[11px] text-slate-600">
                        {groupData.exercisesCount} {t('exercisesCount', lang).toLowerCase()}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Body Measurement */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-700 p-4 sm:p-6 shadow-2xl text-white space-y-4 sm:space-y-6 my-auto max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <Scale className="h-6 w-6 text-emerald-400" />
                <h3 className="text-lg font-bold">{t('newMeasurementTitle', lang)}</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddMeasurement} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    {t('measurementDate', lang)}
                  </label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    {t('bodyWeightLabel', lang)}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="79.5"
                    value={formWeight}
                    onChange={(e) => setFormWeight(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    {t('bodyFatLabel', lang)}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="16.0"
                    value={formFat}
                    onChange={(e) => setFormFat(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    {t('musclePercentLabel', lang)}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="42.5"
                    value={formMuscle}
                    onChange={(e) => setFormMuscle(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {t('girthsHeading', lang)}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">{t('waist', lang)} ({t('cm', lang)})</label>
                  <input
                    type="number"
                    step="0.5"
                    placeholder="81.5"
                    value={formWaist}
                    onChange={(e) => setFormWaist(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">{t('chest', lang)} ({t('cm', lang)})</label>
                  <input
                    type="number"
                    step="0.5"
                    placeholder="104.0"
                    value={formChest}
                    onChange={(e) => setFormChest(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">{t('hips', lang)} ({t('cm', lang)})</label>
                  <input
                    type="number"
                    step="0.5"
                    placeholder="97.0"
                    value={formHips}
                    onChange={(e) => setFormHips(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">{t('bicep', lang)} ({t('cm', lang)})</label>
                  <input
                    type="number"
                    step="0.5"
                    placeholder="38.0"
                    value={formBicep}
                    onChange={(e) => setFormBicep(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">{t('thigh', lang)} ({t('cm', lang)})</label>
                  <input
                    type="number"
                    step="0.5"
                    placeholder="58.5"
                    value={formThigh}
                    onChange={(e) => setFormThigh(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">{t('calves', lang)} ({t('cm', lang)})</label>
                  <input
                    type="number"
                    step="0.5"
                    placeholder="38.5"
                    value={formCalves}
                    onChange={(e) => setFormCalves(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">{t('shoulders', lang)} ({t('cm', lang)})</label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="122.0"
                  value={formShoulders}
                  onChange={(e) => setFormShoulders(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">
                  {t('measurementNote', lang)}
                </label>
                <input
                  type="text"
                  placeholder="notes..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  {t('cancel', lang)}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition"
                >
                  {t('saveMeasurement', lang)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
