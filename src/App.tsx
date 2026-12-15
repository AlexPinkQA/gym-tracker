import React, { useState, useEffect, useCallback } from 'react';
import { WORKOUT_PROGRAM } from './data/workoutProgram';
import { CompletedWorkout, BodyMeasurement, ActiveTab, Language } from './types';
import {
  loadHistory,
  saveHistory,
  loadCurrentLetter,
  saveCurrentLetter,
  getNextLetter,
  getExerciseHistory,
  generateSampleHistory,
  loadBodyMeasurements,
  saveBodyMeasurements,
  generateSampleMeasurements,
} from './utils/storage';
import { loadLanguage, saveLanguage, t } from './utils/i18n';
import { Navbar } from './components/Navbar';
import { CycleNav } from './components/CycleNav';
import { WorkoutActiveView } from './components/WorkoutActiveView';
import { WorkoutHistoryView } from './components/WorkoutHistoryView';
import { DashboardView } from './components/DashboardView';
import { RestTimer } from './components/RestTimer';
import { BackupModal } from './components/BackupModal';
import { ArrowDown, CheckCircle2 } from 'lucide-react';

export const App: React.FC = () => {
  const [lang, setLang] = useState<Language>(loadLanguage());
  const [activeTab, setActiveTab] = useState<ActiveTab>('workout');
  const [history, setHistory] = useState<CompletedWorkout[]>([]);
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [currentLetter, setCurrentLetter] = useState<string>('A');
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [timerAutoStart, setTimerAutoStart] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initialize data from localStorage on mount
  useEffect(() => {
    const savedHistory = loadHistory();
    setHistory(savedHistory);
    const savedLetter = loadCurrentLetter();
    setCurrentLetter(savedLetter);
    const savedMeas = loadBodyMeasurements();
    setMeasurements(savedMeas);
  }, []);

  const handleToggleLang = () => {
    const nextLang: Language = lang === 'uk' ? 'en' : 'uk';
    setLang(nextLang);
    saveLanguage(nextLang);
  };

  // Update current letter and save
  const handleSelectLetter = (letter: string) => {
    setCurrentLetter(letter);
    saveCurrentLetter(letter);
  };

  // Get active workout definition
  const currentWorkout =
    WORKOUT_PROGRAM.find((w) => w.letter === currentLetter) || WORKOUT_PROGRAM[0];

  // History lookup for any exercise
  const getExerciseHistoryFor = useCallback(
    (exerciseId: string, exerciseName: string) => {
      return getExerciseHistory(history, exerciseId, exerciseName, 3);
    },
    [history]
  );

  // Finish Workout Handler
  const handleFinishWorkout = (completed: CompletedWorkout) => {
    const nextHistory = [completed, ...history];
    setHistory(nextHistory);
    saveHistory(nextHistory);

    const nextLetter = getNextLetter(completed.workoutLetter);
    setCurrentLetter(nextLetter);
    saveCurrentLetter(nextLetter);

    // Simple toast notification
    const workoutName =
      lang === 'en' && completed.workoutLetter
        ? WORKOUT_PROGRAM.find((w) => w.letter === completed.workoutLetter)?.titleEn || completed.workoutTitle
        : completed.workoutTitle;

    setToastMessage(
      `${workoutName} ${t('workoutFinishedToast', lang)} ${t('nextIsDay', lang)} ${nextLetter}.`
    );
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  const handleDeleteWorkout = (id: string) => {
    const nextHistory = history.filter((w) => w.id !== id);
    setHistory(nextHistory);
    saveHistory(nextHistory);
  };

  const handleSaveMeasurements = (newMeas: BodyMeasurement[]) => {
    setMeasurements(newMeas);
    saveBodyMeasurements(newMeas);
    setToastMessage(t('measurementsUpdated', lang));
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleLoadSampleData = () => {
    const sample = generateSampleHistory();
    const nextHistory = [...sample, ...history];
    setHistory(nextHistory);
    saveHistory(nextHistory);

    const sampleMeas = generateSampleMeasurements();
    setMeasurements(sampleMeas);
    saveBodyMeasurements(sampleMeas);

    setToastMessage(t('demoLoadedToast', lang));
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleClearAll = () => {
    setHistory([]);
    saveHistory([]);
    setMeasurements([]);
    saveBodyMeasurements([]);
    setToastMessage(t('dataClearedToast', lang));
    setTimeout(() => setToastMessage(null), 2500);
  };

  const scrollToHistory = () => {
    if (activeTab !== 'workout') {
      setActiveTab('workout');
    }
    setTimeout(() => {
      const el = document.getElementById('workout-history-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  // Letters completed in the recent 5 workouts
  const recentLettersCompleted = history.slice(0, 5).map((w) => w.workoutLetter);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased selection:bg-emerald-500 selection:text-slate-950 pb-28">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-11/12 max-w-lg rounded-2xl bg-emerald-500 p-3.5 text-slate-950 shadow-xl transition-all">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <p className="text-sm font-bold leading-snug">{toastMessage}</p>
          </div>
        </div>
      )}

      {/* Navigation Header */}
      <Navbar
        currentLetter={currentLetter}
        historyCount={history.length}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenBackup={() => setIsBackupOpen(true)}
        onScrollToHistory={scrollToHistory}
        lang={lang}
        onToggleLang={handleToggleLang}
      />

      <main className="mx-auto w-full max-w-4xl px-3 py-4 sm:px-6 sm:py-6 space-y-5 sm:space-y-8 flex-1">
        {activeTab === 'workout' ? (
          <>
            {/* Cycle Navigation */}
            <div className="rounded-2xl sm:rounded-3xl bg-slate-900/80 p-3 sm:p-5 border border-slate-800 shadow-md">
              <CycleNav
                workouts={WORKOUT_PROGRAM}
                currentLetter={currentLetter}
                onSelectLetter={handleSelectLetter}
                recentLettersCompleted={recentLettersCompleted}
                lang={lang}
              />
            </div>

            {/* Active Workout Tracker */}
            <WorkoutActiveView
              key={currentWorkout.id}
              workout={currentWorkout}
              history={history}
              lang={lang}
              getExerciseHistoryFor={getExerciseHistoryFor}
              onFinishWorkout={handleFinishWorkout}
              onTriggerRestTimer={(secs) => setTimerAutoStart(secs || 90)}
            />

            {/* Separator / Transition to History */}
            <div className="flex items-center justify-center gap-3 py-2 text-slate-600">
              <div className="h-px flex-1 bg-slate-800" />
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <ArrowDown className="h-4 w-4 text-emerald-400" />
                <span>{t('historySectionTitle', lang)}</span>
              </div>
              <div className="h-px flex-1 bg-slate-800" />
            </div>

            {/* Completed Workouts History List (moves to bottom) */}
            <WorkoutHistoryView
              history={history}
              onDeleteWorkout={handleDeleteWorkout}
              onLoadSampleData={handleLoadSampleData}
              lang={lang}
            />
          </>
        ) : (
          /* Dashboard View: Exercise progress, body measurements, fat & muscle % */
          <DashboardView
            history={history}
            measurements={measurements}
            lang={lang}
            onSaveMeasurements={handleSaveMeasurements}
          />
        )}
      </main>

      {/* Rest Timer Floating Component */}
      <RestTimer
        autoStartSeconds={timerAutoStart}
        onTimerClose={() => setTimerAutoStart(null)}
        lang={lang}
      />

      {/* Data Backup Modal */}
      <BackupModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
        onDataReload={() => {
          setHistory(loadHistory());
          setMeasurements(loadBodyMeasurements());
        }}
        onLoadSampleData={handleLoadSampleData}
        onClearAll={handleClearAll}
        lang={lang}
      />

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900 py-6 text-center text-xs text-slate-600">
        <p>
          Gym Tracker A–E •{' '}
          <a
            href="https://alexpinkqa.github.io/gym-tracker/"
            className="text-slate-400 hover:text-emerald-400 underline underline-offset-2"
          >
            alexpinkqa.github.io/gym-tracker
          </a>
        </p>
      </footer>
    </div>
  );
};
export default App;
