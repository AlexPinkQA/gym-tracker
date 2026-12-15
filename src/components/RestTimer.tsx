import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Timer, Plus, Minus, Volume2, X } from 'lucide-react';
import { sound } from '../utils/sound';
import { Language } from '../types';

interface RestTimerProps {
  autoStartSeconds?: number | null;
  onTimerClose?: () => void;
  lang?: Language;
}

export const RestTimer: React.FC<RestTimerProps> = ({
  autoStartSeconds,
  onTimerClose,
  lang = 'uk',
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [initialSeconds, setInitialSeconds] = useState(90);
  const [remaining, setRemaining] = useState(90);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  // Auto-start timer if triggered by set completion
  useEffect(() => {
    if (autoStartSeconds && autoStartSeconds > 0) {
      setInitialSeconds(autoStartSeconds);
      setRemaining(autoStartSeconds);
      setIsRunning(true);
      setIsOpen(true);
    }
  }, [autoStartSeconds]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            sound.playTimerDone();
            if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
              navigator.vibrate([200, 100, 200]);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const toggleRun = () => {
    if (remaining === 0) {
      setRemaining(initialSeconds);
      setIsRunning(true);
    } else {
      setIsRunning(!isRunning);
    }
  };

  const reset = () => {
    setIsRunning(false);
    setRemaining(initialSeconds);
  };

  const adjustSeconds = (delta: number) => {
    setRemaining((prev) => Math.max(0, prev + delta));
  };

  const setPreset = (sec: number) => {
    setInitialSeconds(sec);
    setRemaining(sec);
    setIsRunning(true);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progress = initialSeconds > 0 ? ((initialSeconds - remaining) / initialSeconds) * 100 : 0;

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-slate-900/90 border border-slate-700/80 px-4 py-2.5 shadow-2xl backdrop-blur-md text-emerald-400 hover:text-emerald-300 transition hover:scale-105 active:scale-95"
      >
        <Timer className={`h-5 w-5 ${isRunning ? 'animate-spin' : ''}`} />
        <span className="font-mono text-sm font-bold text-white">
          {formatTime(remaining)}
        </span>
        {isRunning && (
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        )}
      </button>
    );
  }

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 w-80 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-slate-900/95 border border-slate-750 p-3 sm:p-4 shadow-2xl backdrop-blur-md text-white transition-all">
      {/* Progress line */}
      <div className="absolute top-0 left-0 right-0 h-1.5 rounded-t-2xl overflow-hidden bg-slate-800">
        <div
          className={`h-full transition-all duration-300 ${
            remaining === 0 ? 'bg-red-500' : isRunning ? 'bg-emerald-500' : 'bg-amber-500'
          }`}
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <Timer className={`h-5 w-5 ${isRunning ? 'text-emerald-400 animate-spin' : 'text-slate-400'}`} style={{ animationDuration: '3s' }} />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            {lang === 'uk' ? 'Час відпочинку' : 'Rest Timer'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => sound.playTimerDone()}
            title={lang === 'uk' ? 'Тестовий звук' : 'Test sound'}
            className="rounded p-1 text-slate-400 hover:text-white"
          >
            <Volume2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded p-1 text-slate-400 hover:text-white"
          >
            <Minus className="h-4 w-4" />
          </button>
          {onTimerClose && (
            <button
              onClick={onTimerClose}
              className="rounded p-1 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Timer Display */}
      <div className="my-2 flex items-center justify-between gap-1 sm:gap-2">
        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            onClick={() => adjustSeconds(-15)}
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 active:scale-95 flex items-center justify-center font-bold text-xs sm:text-sm shrink-0"
          >
            -15
          </button>
          <div
            className={`font-mono text-3xl sm:text-4xl font-extrabold tracking-tight px-0.5 ${
              remaining === 0
                ? 'text-red-400 animate-bounce'
                : isRunning
                ? 'text-emerald-400'
                : 'text-white'
            }`}
          >
            {formatTime(remaining)}
          </div>
          <button
            onClick={() => adjustSeconds(15)}
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 active:scale-95 flex items-center justify-center font-bold text-xs sm:text-sm shrink-0"
          >
            +15
          </button>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            onClick={reset}
            title={lang === 'uk' ? 'Скинути' : 'Reset'}
            className="rounded-xl bg-slate-800 p-2 sm:p-2.5 text-slate-300 hover:bg-slate-700 hover:text-white transition active:scale-95"
          >
            <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
          <button
            onClick={toggleRun}
            className={`flex items-center gap-1 sm:gap-1.5 rounded-xl px-2.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold transition active:scale-95 ${
              isRunning
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4 sm:h-5 sm:w-5 fill-current" /> {lang === 'uk' ? 'Пауза' : 'Pause'}
              </>
            ) : (
              <>
                <Play className="h-4 w-4 sm:h-5 sm:w-5 fill-current" />{' '}
                {remaining === 0
                  ? (lang === 'uk' ? 'Заново' : 'Restart')
                  : (lang === 'uk' ? 'Старт' : 'Start')}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Preset pills */}
      <div className="flex items-center justify-between gap-1.5 pt-1">
        {[45, 60, 90, 120, 180].map((sec) => (
          <button
            key={sec}
            onClick={() => setPreset(sec)}
            className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition active:scale-95 ${
              initialSeconds === sec && isRunning
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-750 hover:text-white'
            }`}
          >
            {sec >= 60 ? (lang === 'uk' ? `${sec / 60}хв` : `${sec / 60}m`) : `${sec}s`}
          </button>
        ))}
      </div>
    </div>
  );
};
