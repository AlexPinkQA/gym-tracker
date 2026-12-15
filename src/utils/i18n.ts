import { Language, MuscleGroup } from '../types';

const LANG_KEY = 'gym_tracker_lang_v1';

export function loadLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'uk') return saved;
    return 'uk';
  } catch {
    return 'uk';
  }
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch (e) {
    console.error('Failed to save language', e);
  }
}

export const MUSCLE_GROUPS_I18N: Record<MuscleGroup, { uk: string; en: string }> = {
  legs: { uk: 'Ноги', en: 'Legs' },
  chest: { uk: 'Груди', en: 'Chest' },
  back: { uk: 'Спина', en: 'Back' },
  shoulders: { uk: 'Плечі', en: 'Shoulders' },
  arms: { uk: 'Руки', en: 'Arms' },
  core: { uk: 'Кор / Прес', en: 'Core' },
};

export const TRANSLATIONS = {
  uk: {
    // Header & Navigation
    appTitle: 'GYM TRACKER',
    splitSubtitle: '5-денний спліт',
    tabWorkout: 'Тренування',
    tabDashboard: 'Дашборд',
    historyBtn: 'Історія',
    dataBtn: 'Дані',
    cycleNavigation: 'Цикл тренувань (A–E)',

    // Active Workout
    completeExercise: 'Завершити вправу',
    exerciseCompleted: 'Вправу завершено',
    finishWorkout: 'Завершити тренування',
    finishWorkoutConfirm: 'Завершити це тренування та перейти до наступного дня циклу?',
    finishWorkoutNotice: 'Всі виконані підходи будуть зафіксовані в історію, а активне тренування переміститься вниз.',
    startTimerPrompt: 'Таймер відпочинку',
    pullPrevious: 'Підтягнути з останнього',
    targetSetsReps: 'Ціль',
    set: 'Сет',
    weight: 'Вага (кг)',
    reps: 'Повтори',
    notes: 'Нотатки до вправи...',
    addSet: '+ Додати підхід',
    removeSet: 'Видалити підхід',
    prevHistoryTitle: 'Історія за 3 останні рази:',
    noHistoryYet: 'Ще немає попередньої історії для цієї вправи',
    onlyWeightAndReps: 'вага × повторення',

    // Completed History Section
    historySectionTitle: 'Історія виконаних тренувань',
    noWorkoutsYet: 'Ви ще не завершили жодного тренування',
    loadDemoHistory: 'Завантажити 3 демо-дні',
    deleteWorkout: 'Видалити',
    deleteWorkoutConfirm: 'Ви дійсно хочете видалити цей запис тренування з історії?',
    totalVolume: 'Загальний тоннаж',
    setsCompleted: 'Підходів виконано',

    // Dashboard
    dashboardTitle: 'Дашборд прогресу',
    dashboardSubtitle: 'Аналітика прогресу вправ, груп мʼязів та динаміки складу тіла',
    dashboardTabBody: 'Склад тіла та заміри',
    dashboardTabExercises: 'Прогрес у вправах',
    dashboardTabMuscles: 'Прогрес по групам мʼязів',

    // Body Composition
    bodyWeight: 'Вага тіла',
    bodyFat: 'Відсоток жиру',
    muscleMass: 'Відсоток мʼязів',
    kg: 'кг',
    cm: 'см',
    percent: '%',
    lastMeasurement: 'Останній замір',
    noRecords: 'Записів немає',
    recordNewMeasurement: '+ Записати новий замір',
    loadSampleMeasurements: 'Завантажити зразок даних (3 заміри)',
    bodyCompositionTrends: 'Динаміка складу тіла',
    bodyMeasurementsGirths: 'Обхвати та заміри тіла (см)',
    measurementsHistory: 'Історія замірів',
    date: 'Дата',
    actions: 'Дії',
    deleteMeasurementConfirm: 'Видалити цей запис замірів?',
    baseLine: 'База',

    // Circumferences
    waist: 'Талія',
    chest: 'Груди',
    hips: 'Стегна',
    bicep: 'Біцепс',
    thigh: 'Стегно',
    calves: 'Литки',
    shoulders: 'Плечі',

    // Exercise Analytics
    allExercisesTitle: 'Всі вправи програми (A–E)',
    allExercisesSubtitle: 'Оберіть вправу нижче для детальних графіків та історії сесій',
    maxWeightPR: 'Рекорд ваги (PR)',
    weightGain: 'Приріст ваги',
    maxVolume: 'Рекорд тоннажу',
    totalSessions: 'Тренувань',
    maxLiftedWeight: 'Максимальна вага',
    sinceFirstTime: 'З першого разу',
    volumePerWorkout: 'Тоннаж сесії',
    inHistory: 'У збереженій історії',
    progressionChart: 'Графік прогресу робочої ваги',
    exerciseSessionHistory: 'Історія виконання',
    noSessionsForExercise: 'Для цієї вправи ще немає виконаних тренувань.',

    // Muscle Groups Dashboard
    muscleGroupAnalytics: 'Аналітика по групам мʼязів',
    muscleGroupSubtitle: 'Розподіл навантаження та сумарний тоннаж по групах мʼязів',
    totalVolumeByGroup: 'Сумарний тоннаж (кг)',
    shareOfVolume: 'Частка у загальному тоннажі',
    exercisesCount: 'Кількість вправ',
    trend: 'Динаміка',

    // Modal Add Measurement
    newMeasurementTitle: 'Новий замір тіла',
    measurementDate: 'Дата заміру',
    bodyWeightLabel: 'Вага тіла (кг) *',
    bodyFatLabel: 'Відсоток жиру (%)',
    musclePercentLabel: 'Відсоток мʼязів (%)',
    girthsHeading: 'Заміри обхватів (в сантиметрах)',
    measurementNote: 'Нотатка до заміру',
    saveMeasurement: 'Зберегти замір',
    cancel: 'Скасувати',

    // Backup Modal
    dataManagement: 'Керування даними',
    backupNotice: 'Усі ваші тренування зберігаються локально в браузері. Рекомендується регулярно експортувати резервну копію.',
    exportBackup: 'Експортувати резервну копію',
    exportDesc: 'Завантажити історію та заміри у файлі .json',
    importBackup: 'Імпортувати дані з файлу',
    importDesc: 'Відновити з файлу .json',
    loadDemoData: 'Завантажити демо-дані',
    loadDemoDesc: '3 тренувальні дні та заміри тіла для тестування',
    clearAllData: 'Очистити всі дані',
    clearAllDesc: 'Видалити тренування та заміри з памʼяті браузера',
    clearAllConfirm: 'Ви впевнені? Це видалить ВСЮ збережену історію та заміри безповоротно!',

    // Toasts
    workoutFinishedToast: 'завершено. Запис додано до історії.',
    nextIsDay: 'Наступне:',
    measurementsUpdated: 'Заміри оновлено.',
    demoLoadedToast: 'Демо-дані завантажено.',
    dataClearedToast: 'Дані очищено.',
    exerciseCompletedToast: 'Вправу позначено як завершену!',

    // Timer
    restTimer: 'Таймер відпочинку',
    seconds: 'сек',
    min: 'хв',
  },

  en: {
    // Header & Navigation
    appTitle: 'GYM TRACKER',
    splitSubtitle: '5-day split',
    tabWorkout: 'Workouts',
    tabDashboard: 'Dashboard',
    historyBtn: 'History',
    dataBtn: 'Data',
    cycleNavigation: 'Workout Cycle (A–E)',

    // Active Workout
    completeExercise: 'Complete Exercise',
    exerciseCompleted: 'Exercise Completed',
    finishWorkout: 'Finish Workout',
    finishWorkoutConfirm: 'Finish this workout and advance to the next day in the cycle?',
    finishWorkoutNotice: 'All completed sets will be recorded in history and this session moves below.',
    startTimerPrompt: 'Rest Timer',
    pullPrevious: 'Auto-fill from last',
    targetSetsReps: 'Target',
    set: 'Set',
    weight: 'Weight (kg)',
    reps: 'Reps',
    notes: 'Exercise notes...',
    addSet: '+ Add Set',
    removeSet: 'Remove Set',
    prevHistoryTitle: 'Previous 3 sessions:',
    noHistoryYet: 'No previous history recorded for this exercise yet',
    onlyWeightAndReps: 'weight × reps',

    // Completed History Section
    historySectionTitle: 'Completed Workouts History',
    noWorkoutsYet: 'No workouts completed yet',
    loadDemoHistory: 'Load 3 Demo Days',
    deleteWorkout: 'Delete',
    deleteWorkoutConfirm: 'Are you sure you want to delete this workout entry?',
    totalVolume: 'Total Volume',
    setsCompleted: 'Sets Completed',

    // Dashboard
    dashboardTitle: 'Progress Dashboard',
    dashboardSubtitle: 'Exercise progression, muscle groups volume, and body composition analytics',
    dashboardTabBody: 'Body Composition & Girths',
    dashboardTabExercises: 'Exercise Progression',
    dashboardTabMuscles: 'Muscle Groups Progress',

    // Body Composition
    bodyWeight: 'Body Weight',
    bodyFat: 'Body Fat',
    muscleMass: 'Muscle Mass',
    kg: 'kg',
    cm: 'cm',
    percent: '%',
    lastMeasurement: 'Latest record',
    noRecords: 'No records',
    recordNewMeasurement: '+ Log New Measurement',
    loadSampleMeasurements: 'Load Sample Data (3 entries)',
    bodyCompositionTrends: 'Body Composition Trends',
    bodyMeasurementsGirths: 'Body Circumferences (cm)',
    measurementsHistory: 'Measurements Log',
    date: 'Date',
    actions: 'Actions',
    deleteMeasurementConfirm: 'Delete this measurement entry?',
    baseLine: 'Base',

    // Circumferences
    waist: 'Waist',
    chest: 'Chest',
    hips: 'Hips',
    bicep: 'Bicep',
    thigh: 'Thigh',
    calves: 'Calves',
    shoulders: 'Shoulders',

    // Exercise Analytics
    allExercisesTitle: 'All Program Exercises (A–E)',
    allExercisesSubtitle: 'Select any exercise below for charts and detailed set logs',
    maxWeightPR: 'Max Weight PR',
    weightGain: 'Weight Gain',
    maxVolume: 'Session Volume PR',
    totalSessions: 'Sessions',
    maxLiftedWeight: 'All-time max weight',
    sinceFirstTime: 'Since initial log',
    volumePerWorkout: 'Session Volume',
    inHistory: 'In saved history',
    progressionChart: 'Working Weight Progression Chart',
    exerciseSessionHistory: 'Exercise Session Logs',
    noSessionsForExercise: 'No completed workouts for this exercise yet.',

    // Muscle Groups Dashboard
    muscleGroupAnalytics: 'Muscle Group Analytics',
    muscleGroupSubtitle: 'Load distribution and total tonnage across muscle groups',
    totalVolumeByGroup: 'Total Volume (kg)',
    shareOfVolume: 'Share of Total Volume',
    exercisesCount: 'Exercises Count',
    trend: 'Trend',

    // Modal Add Measurement
    newMeasurementTitle: 'Log Body Measurement',
    measurementDate: 'Date',
    bodyWeightLabel: 'Body Weight (kg) *',
    bodyFatLabel: 'Body Fat (%)',
    musclePercentLabel: 'Muscle Mass (%)',
    girthsHeading: 'Body Circumferences (in centimeters)',
    measurementNote: 'Notes',
    saveMeasurement: 'Save Measurement',
    cancel: 'Cancel',

    // Backup Modal
    dataManagement: 'Data Management',
    backupNotice: 'All workout data is stored locally in your browser. Regularly export a JSON backup to keep your records safe.',
    exportBackup: 'Export Backup File',
    exportDesc: 'Download history and body metrics as .json',
    importBackup: 'Import Data from File',
    importDesc: 'Restore from a .json file',
    loadDemoData: 'Load Demo Data',
    loadDemoDesc: 'Populate 3 workout sessions and sample measurements',
    clearAllData: 'Wipe All Data',
    clearAllDesc: 'Clear workouts and measurements from browser storage',
    clearAllConfirm: 'Are you sure? This will permanently delete all workouts and measurements!',

    // Toasts
    workoutFinishedToast: 'completed! Entry saved to history.',
    nextIsDay: 'Next workout:',
    measurementsUpdated: 'Measurements updated.',
    demoLoadedToast: 'Demo data loaded.',
    dataClearedToast: 'All data cleared.',
    exerciseCompletedToast: 'Exercise marked as completed!',

    // Timer
    restTimer: 'Rest Timer',
    seconds: 'sec',
    min: 'min',
  },
};

export function t(key: keyof typeof TRANSLATIONS['uk'], lang: Language): string {
  return TRANSLATIONS[lang]?.[key] || TRANSLATIONS['uk'][key] || key;
}
