import React, { useRef } from 'react';
import { X, Download, Upload, Trash2, Database, Sparkles } from 'lucide-react';
import { exportDataAsJSON, importDataFromJSON } from '../utils/storage';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataReload: () => void;
  onLoadSampleData: () => void;
  onClearAll: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  onClose,
  onDataReload,
  onLoadSampleData,
  onClearAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    exportDataAsJSON();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const success = await importDataFromJSON(file);
      if (success) {
        onDataReload();
        alert('Дані успішно імпортовано!');
        onClose();
      }
    } catch {
      alert('Помилка під час імпорту файлу');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-slate-900 border border-slate-700 p-6 shadow-2xl text-white space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-6 w-6 text-emerald-400" />
            <h3 className="text-lg font-bold">Керування даними</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          Усі ваші тренування зберігаються локально в браузері на цьому пристрої. Рекомендується регулярно експортувати резервну копію, щоб не втратити історію при очищенні кешу.
        </p>

        <div className="space-y-3">
          {/* Export button */}
          <button
            onClick={handleExport}
            className="w-full flex items-center justify-between rounded-2xl bg-slate-800 hover:bg-slate-750 p-4 border border-slate-700 text-left transition active:scale-95"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
                <Download className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Експортувати резервну копію</div>
                <div className="text-xs text-slate-400">Завантажити історію у файлі .json</div>
              </div>
            </div>
          </button>

          {/* Import button */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-between rounded-2xl bg-slate-800 hover:bg-slate-750 p-4 border border-slate-700 text-left transition active:scale-95"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-teal-500/10 p-2.5 text-teal-400">
                <Upload className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Імпортувати дані з файлу</div>
                <div className="text-xs text-slate-400">Відновити з файлу .json</div>
              </div>
            </div>
          </button>

          {/* Load Sample Data */}
          <button
            onClick={() => {
              onLoadSampleData();
              onClose();
            }}
            className="w-full flex items-center justify-between rounded-2xl bg-slate-800 hover:bg-slate-750 p-4 border border-slate-700 text-left transition active:scale-95"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-500/10 p-2.5 text-amber-400">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Завантажити 3 демо-дні</div>
                <div className="text-xs text-slate-400">Для тестування відображення історії</div>
              </div>
            </div>
          </button>

          {/* Clear all */}
          <button
            onClick={() => {
              if (window.confirm('Ви впевнені? Це видалить ВСЮ збережену історію тренувань!')) {
                onClearAll();
                onClose();
              }
            }}
            className="w-full flex items-center justify-between rounded-2xl bg-red-950/20 hover:bg-red-950/40 p-4 border border-red-900/40 text-left transition active:scale-95"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-red-500/10 p-2.5 text-red-400">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-red-300">Очистити всю історію</div>
                <div className="text-xs text-red-400/80">Видалити всі дані з пам'яті браузера</div>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
