import React, { useState, useMemo } from 'react';
import {
  CompletedWorkout,
  BodyMeasurement,
} from '../types';
import { WORKOUT_PROGRAM } from '../data/workoutProgram';
import { formatDate, generateSampleMeasurements } from '../utils/storage';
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
  CheckCircle2,
  ChevronRight,
  Info,
} from 'lucide-react';

interface DashboardViewProps {
  history: CompletedWorkout[];
  measurements: BodyMeasurement[];
  onSaveMeasurements: (measurements: BodyMeasurement[]) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  history,
  measurements,
  onSaveMeasurements,
}) => {
  const [activeSection, setActiveSection] = useState<'body' | 'exercises'>('body');
  const [metricTab, setMetricTab] = useState<'weight' | 'fat' | 'muscle'>('weight');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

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

  // Collect all unique exercises from the 5 programs
  const allProgramExercises = useMemo(() => {
    const map = new Map<string, { id: string; name: string; workoutLetters: string[] }>();
    WORKOUT_PROGRAM.forEach((w) => {
      w.exercises.forEach((ex) => {
        const existing = map.get(ex.name);
        if (existing) {
          if (!existing.workoutLetters.includes(w.letter)) {
            existing.workoutLetters.push(w.letter);
          }
        } else {
          map.set(ex.name, {
            id: ex.id,
            name: ex.name,
            workoutLetters: [w.letter],
          });
        }
      });
    });
    return Array.from(map.values());
  }, []);

  const [selectedExerciseName, setSelectedExerciseName] = useState<string>(
    allProgramExercises[0]?.name || 'Жим ногами'
  );

  // Latest and previous measurements for delta calculation
  const latestMeas = measurements[0] || null;
  const prevMeas = measurements[1] || null;

  const weightDelta =
    latestMeas && prevMeas
      ? +(latestMeas.weightKg - prevMeas.weightKg).toFixed(1)
      : null;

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
      alert('Будь ласка, введіть коректну вагу тіла в кг');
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
    if (window.confirm('Видалити цей запис замірів?')) {
      const updated = measurements.filter((m) => m.id !== id);
      onSaveMeasurements(updated);
    }
  };

  const handleLoadSampleMeas = () => {
    const samples = generateSampleMeasurements();
    onSaveMeasurements(samples);
  };

  // Progression analysis for the selected exercise across workouts
  const exerciseHistoryData = useMemo(() => {
    const sessions: {
      date: string;
      workoutLetter: string;
      sets: { weight: number; reps: number }[];
      maxWeight: number;
      volume: number;
    }[] = [];

    // Chronological order (oldest to newest)
    const reversedHistory = [...history].reverse();

    reversedHistory.forEach((w) => {
      const matched = w.exercises.find(
        (ex) =>
          ex.exerciseName.toLowerCase().trim() ===
          selectedExerciseName.toLowerCase().trim()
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
  }, [history, selectedExerciseName]);

  const exercisePR = useMemo(() => {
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

  // SVG Chart rendering helpers
  const renderLineChart = (
    data: { label: string; value: number }[],
    unit: string,
    strokeColor = '#10b981',
    fillGradient = 'emerald'
  ) => {
    if (data.length < 2) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500">
          <Activity className="h-8 w-8 mb-2 text-slate-600" />
          <p className="text-sm">Потрібно мінімум 2 записи для побудови графіка</p>
        </div>
      );
    }

    const width = 600;
    const height = 220;
    const padding = 35;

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
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[480px] h-auto overflow-visible"
        >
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
                <text
                  x={padding - 8}
                  y={y + 4}
                  fill="#94a3b8"
                  fontSize="10"
                  textAnchor="end"
                  fontFamily="sans-serif"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Gradient area */}
          <path d={areaD} fill={`url(#grad-${fillGradient})`} />

          {/* Polyline */}
          <path
            d={pathD}
            fill="none"
            stroke={strokeColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Points & Labels */}
          {points.map((pt, idx) => (
            <g key={idx} className="group">
              <circle
                cx={pt.x}
                cy={pt.y}
                r="4.5"
                fill="#0f172a"
                stroke={strokeColor}
                strokeWidth="2.5"
                className="transition-all hover:r-6"
              />
              <text
                x={pt.x}
                y={pt.y - 10}
                fill="#f8fafc"
                fontSize="11"
                fontWeight="bold"
                textAnchor="middle"
              >
                {pt.value}
                <tspan fontSize="9" fill="#94a3b8"> {unit}</tspan>
              </text>
              <text
                x={pt.x}
                y={height - padding + 16}
                fill="#94a3b8"
                fontSize="10"
                textAnchor="middle"
              >
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  // Prepare chart data for body metrics (chronological)
  const bodyChartData = useMemo(() => {
    const chron = [...measurements].reverse();
    return chron.map((m) => {
      let val = 0;
      if (metricTab === 'weight') val = m.weightKg;
      else if (metricTab === 'fat') val = m.bodyFatPercent || 0;
      else if (metricTab === 'muscle') val = m.musclePercent || 0;

      const dateLabel = m.date.length > 5 ? m.date.slice(5) : m.date;
      return {
        label: dateLabel,
        value: val,
      };
    }).filter((d) => d.value > 0);
  }, [measurements, metricTab]);

  return (
    <div className="space-y-6">
      {/* Dashboard Top Header & Mode Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-3xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
        <div>
          <div className="flex items-center gap-2.5">
            <TrendingUp className="h-6 w-6 text-emerald-400" />
            <h2 className="text-xl font-bold tracking-tight text-white">Дашборд прогресу</h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Аналітика робочої ваги у вправах, заміри тіла, вага та склад тканин
          </p>
        </div>

        {/* Section switcher pills */}
        <div className="flex rounded-2xl bg-slate-950 p-1 border border-slate-800">
          <button
            onClick={() => setActiveSection('body')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeSection === 'body'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Scale className="h-4 w-4" />
            <span>Склад тіла та заміри</span>
          </button>
          <button
            onClick={() => setActiveSection('exercises')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeSection === 'exercises'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Dumbbell className="h-4 w-4" />
            <span>Прогрес у вправах</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: BODY MEASUREMENTS & COMPOSITION */}
      {activeSection === 'body' && (
        <div className="space-y-6">
          {/* Top KPI Cards: Вага, Жир, Мʼязи */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Вага Card */}
            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Вага тіла
                </span>
                <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-400">
                  <Scale className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">
                  {latestMeas ? `${latestMeas.weightKg}` : '—'}
                </span>
                <span className="text-sm font-semibold text-slate-400">кг</span>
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
                    {weightDelta > 0 ? `+${weightDelta}` : weightDelta} кг
                  </span>
                )}
              </div>
              <div className="mt-2 text-[11px] text-slate-500">
                {latestMeas ? `Останній замір: ${formatDate(latestMeas.date)}` : 'Записів немає'}
              </div>
            </div>

            {/* % Жиру Card */}
            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Відсоток жиру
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
                {latestMeas?.bodyFatPercent ? 'Ціль: підтримання рельєфу' : 'Не вказано в замірі'}
              </div>
            </div>

            {/* % Мʼязів Card */}
            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Відсоток мʼязів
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
                {latestMeas?.musclePercent ? 'Суха мʼязова маса' : 'Не вказано в замірі'}
              </div>
            </div>
          </div>

          {/* Action Row: Add measurement & sample seed */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition active:scale-95"
            >
              <Plus className="h-5 w-5" />
              <span>Записати новий замір</span>
            </button>

            {measurements.length === 0 && (
              <button
                onClick={handleLoadSampleMeas}
                className="flex items-center gap-2 rounded-2xl bg-slate-800 hover:bg-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-300 transition"
              >
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span>Завантажити зразок даних (3 заміри)</span>
              </button>
            )}
          </div>

          {/* Chart Panel */}
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white">Динаміка складу тіла</h3>
                <p className="text-xs text-slate-400">Графік зміни параметрів з часом</p>
              </div>

              {/* Chart metric selector */}
              <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800 self-start sm:self-auto">
                <button
                  onClick={() => setMetricTab('weight')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    metricTab === 'weight'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Вага (кг)
                </button>
                <button
                  onClick={() => setMetricTab('fat')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    metricTab === 'fat'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  % Жиру
                </button>
                <button
                  onClick={() => setMetricTab('muscle')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    metricTab === 'muscle'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  % Мʼязів
                </button>
              </div>
            </div>

            {renderLineChart(
              bodyChartData,
              metricTab === 'weight' ? 'кг' : '%',
              metricTab === 'weight' ? '#10b981' : metricTab === 'fat' ? '#f59e0b' : '#06b6d4',
              metricTab === 'weight' ? 'emerald' : metricTab === 'fat' ? 'amber' : 'cyan'
            )}
          </div>

          {/* Body Girth Measurements (Обхвати в см) */}
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Обхвати та заміри тіла (см)</h3>
                <p className="text-xs text-slate-400">
                  Поточні показники та різниця з першим заміром
                </p>
              </div>
            </div>

            {latestMeas ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {[
                  { key: 'waistCm', label: 'Талія', val: latestMeas.waistCm, unit: 'см' },
                  { key: 'chestCm', label: 'Груди', val: latestMeas.chestCm, unit: 'см' },
                  { key: 'hipsCm', label: 'Стегна', val: latestMeas.hipsCm, unit: 'см' },
                  { key: 'bicepCm', label: 'Біцепс', val: latestMeas.bicepCm, unit: 'см' },
                  { key: 'thighCm', label: 'Стегно', val: latestMeas.thighCm, unit: 'см' },
                  { key: 'calvesCm', label: 'Литки', val: latestMeas.calvesCm, unit: 'см' },
                  { key: 'shouldersCm', label: 'Плечі', val: latestMeas.shouldersCm, unit: 'см' },
                ].map((item) => {
                  // Find delta with first recorded measurement for this part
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
                            delta > 0
                              ? 'text-cyan-400'
                              : delta < 0
                              ? 'text-emerald-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {delta > 0 ? `+${delta}` : delta} см
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-600">База</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500 text-sm">
                Ще немає замірів обхватів. Натисніть «Записати новий замір», щоб додати перші виміри.
              </div>
            )}
          </div>

          {/* Measurements History Table */}
          {measurements.length > 0 && (
            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-md space-y-4">
              <h3 className="text-base font-bold text-white">Історія замірів</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400 uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Дата</th>
                      <th className="py-2.5 px-3">Вага</th>
                      <th className="py-2.5 px-3">% Жиру</th>
                      <th className="py-2.5 px-3">% Мʼязів</th>
                      <th className="py-2.5 px-3">Талія / Груди / Стегна</th>
                      <th className="py-2.5 px-3">Біцепс / Стегно</th>
                      <th className="py-2.5 px-3">Нотатка</th>
                      <th className="py-2.5 px-3 text-right">Дія</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-200">
                    {measurements.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-850/50 transition">
                        <td className="py-3 px-3 font-semibold text-white whitespace-nowrap">
                          {formatDate(m.date)}
                        </td>
                        <td className="py-3 px-3 font-bold text-emerald-400">
                          {m.weightKg} кг
                        </td>
                        <td className="py-3 px-3">
                          {m.bodyFatPercent ? `${m.bodyFatPercent}%` : '—'}
                        </td>
                        <td className="py-3 px-3">
                          {m.musclePercent ? `${m.musclePercent}%` : '—'}
                        </td>
                        <td className="py-3 px-3 text-slate-300">
                          {m.waistCm || '—'} / {m.chestCm || '—'} / {m.hipsCm || '—'} см
                        </td>
                        <td className="py-3 px-3 text-slate-300">
                          {m.bicepCm || '—'} / {m.thighCm || '—'} см
                        </td>
                        <td className="py-3 px-3 text-slate-400 max-w-xs truncate">
                          {m.notes || '—'}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => handleDeleteMeasurement(m.id)}
                            className="rounded-lg p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-800 transition"
                            title="Видалити запис"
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

      {/* SECTION 2: EXERCISE PROGRESSION */}
      {activeSection === 'exercises' && (
        <div className="space-y-6">
          {/* Exercise Picker Card */}
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-md space-y-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
              Оберіть вправу для детального аналізу
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={selectedExerciseName}
                onChange={(e) => setSelectedExerciseName(e.target.value)}
                className="w-full sm:max-w-md rounded-2xl bg-slate-950 border border-slate-700 px-4 py-3 text-sm font-bold text-white focus:border-emerald-500 focus:outline-none"
              >
                {allProgramExercises.map((ex) => (
                  <option key={ex.id} value={ex.name}>
                    {ex.name} (День {ex.workoutLetters.join(', ')})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Exercise PR & Stats Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Рекорд ваги (PR)
                </span>
                <div className="rounded-xl bg-amber-500/10 p-2 text-amber-400">
                  <Trophy className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-white">
                  {exercisePR ? exercisePR.maxWeight : '—'}
                </span>
                <span className="text-sm font-semibold text-slate-400">кг</span>
              </div>
              <div className="mt-2 text-[11px] text-slate-500">
                Максимальна піднята вага
              </div>
            </div>

            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Приріст ваги
                </span>
                <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-400">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-white">
                  {exercisePR && exercisePR.totalSessions > 1
                    ? `${exercisePR.weightGain > 0 ? '+' : ''}${exercisePR.weightGain}`
                    : '0'}
                </span>
                <span className="text-sm font-semibold text-slate-400">кг</span>
              </div>
              <div className="mt-2 text-[11px] text-slate-500">
                З першого зафіксованого разу
              </div>
            </div>

            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Рекорд тоннажу
                </span>
                <div className="rounded-xl bg-cyan-500/10 p-2 text-cyan-400">
                  <Activity className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-white">
                  {exercisePR ? exercisePR.maxVolume : '—'}
                </span>
                <span className="text-sm font-semibold text-slate-400">кг</span>
              </div>
              <div className="mt-2 text-[11px] text-slate-500">
                Обʼєм за одне тренування
              </div>
            </div>

            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Кількість тренувань
                </span>
                <div className="rounded-xl bg-teal-500/10 p-2 text-teal-400">
                  <Calendar className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-white">
                  {exercisePR ? exercisePR.totalSessions : '0'}
                </span>
                <span className="text-sm font-semibold text-slate-400">сесій</span>
              </div>
              <div className="mt-2 text-[11px] text-slate-500">
                У збереженій історії
              </div>
            </div>
          </div>

          {/* Exercise Progression Chart */}
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-md space-y-4">
            <div>
              <h3 className="text-base font-bold text-white">
                Прогрес робочої ваги: {selectedExerciseName}
              </h3>
              <p className="text-xs text-slate-400">
                Максимальна вага (кг) у кожному тренувальному дні
              </p>
            </div>

            {renderLineChart(
              exerciseHistoryData.map((s) => ({
                label: formatDate(s.date),
                value: s.maxWeight,
              })),
              'кг',
              '#10b981',
              'emerald'
            )}
          </div>

          {/* Exercise Session Details History */}
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-md space-y-4">
            <h3 className="text-base font-bold text-white">
              Історія виконання вправи «{selectedExerciseName}»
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
                          День {session.workoutLetter}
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
                              {set.weight} кг
                            </span>
                            <span className="text-slate-400">×</span>
                            <span className="ml-1 text-slate-300 font-bold">
                              {set.reps} повт
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="text-right sm:border-l sm:border-slate-800 sm:pl-4">
                      <div className="text-xs text-slate-400">Тоннаж сесії</div>
                      <div className="text-sm font-extrabold text-cyan-400">
                        {session.volume} кг
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500 text-sm">
                Для цієї вправи ще немає завершених тренувань. Проводьте тренування або завантажте зразок історії.
              </div>
            )}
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
            className="w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-700 p-6 shadow-2xl text-white space-y-6 my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <Scale className="h-6 w-6 text-emerald-400" />
                <h3 className="text-lg font-bold">Новий замір тіла</h3>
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
                {/* Date */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Дата заміру
                  </label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                {/* Weight */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Вага тіла (кг) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="наприклад 79.5"
                    value={formWeight}
                    onChange={(e) => setFormWeight(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                {/* Body Fat % */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Відсоток жиру (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="наприклад 16.0"
                    value={formFat}
                    onChange={(e) => setFormFat(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Muscle % */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Відсоток мʼязів (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="наприклад 42.5"
                    value={formMuscle}
                    onChange={(e) => setFormMuscle(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Circumferences Divider */}
              <div className="pt-2 border-t border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Заміри обхватів (в сантиметрах)
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Талія (см)</label>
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
                  <label className="text-[11px] text-slate-400 block mb-1">Груди (см)</label>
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
                  <label className="text-[11px] text-slate-400 block mb-1">Стегна (см)</label>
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
                  <label className="text-[11px] text-slate-400 block mb-1">Біцепс (см)</label>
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
                  <label className="text-[11px] text-slate-400 block mb-1">Стегно ноги (см)</label>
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
                  <label className="text-[11px] text-slate-400 block mb-1">Литки (см)</label>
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
                <label className="text-[11px] text-slate-400 block mb-1">Плечі (см)</label>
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
                  Нотатка до заміру
                </label>
                <input
                  type="text"
                  placeholder="наприклад: ранок після вихідних, відчуття легкості"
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
                  Скасувати
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition"
                >
                  Зберегти замір
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
