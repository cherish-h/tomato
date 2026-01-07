import React from 'react';
import { Settings, VisualStyle, TimeUnit, DisplayMode } from '../types';
import { X } from './Icons';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onUpdateSettings: (newSettings: Settings) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const handleChange = (key: keyof Settings, value: any) => {
    onUpdateSettings({ ...settings, [key]: value });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-darkcard w-full max-w-md rounded-2xl shadow-2xl p-6 transition-all transform scale-100">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">设置</h2>
          <button onClick={onClose} className="p-1 text-gray-500 hover:text-gray-800 dark:hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
          
          {/* Display Modes */}
          <section>
             <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">展示模式</h3>
             <div className="grid grid-cols-3 gap-2">
                {[
                    { val: DisplayMode.COUNTDOWN, label: '倒计时' },
                    { val: DisplayMode.COUNTUP, label: '正计时' },
                    { val: DisplayMode.REALTIME, label: '实时进度' }
                ].map((opt) => (
                    <button
                        key={opt.val}
                        onClick={() => handleChange('displayMode', opt.val)}
                        className={`py-2 px-1 text-sm rounded-lg border transition ${
                            settings.displayMode === opt.val
                            ? 'bg-primary text-white border-primary'
                            : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                    >
                        {opt.label}
                    </button>
                ))}
             </div>
          </section>

          {/* Time Settings */}
          <section>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">时长 (分钟)</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">专注</label>
                <input
                  type="number"
                  value={settings.focusDuration}
                  onChange={(e) => handleChange('focusDuration', Number(e.target.value))}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">短休</label>
                <input
                  type="number"
                  value={settings.shortBreakDuration}
                  onChange={(e) => handleChange('shortBreakDuration', Number(e.target.value))}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">长休</label>
                <input
                  type="number"
                  value={settings.longBreakDuration}
                  onChange={(e) => handleChange('longBreakDuration', Number(e.target.value))}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-600"
                />
              </div>
            </div>
          </section>

          {/* Visual Settings */}
          <section>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">视觉与风格</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">显示风格</span>
                <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                  <button
                    onClick={() => handleChange('visualStyle', VisualStyle.FLIP)}
                    className={`px-3 py-1 text-sm rounded-md transition ${settings.visualStyle === VisualStyle.FLIP ? 'bg-white dark:bg-gray-600 shadow text-primary' : 'text-gray-500'}`}
                  >
                    翻页
                  </button>
                  <button
                    onClick={() => handleChange('visualStyle', VisualStyle.SIMPLE)}
                    className={`px-3 py-1 text-sm rounded-md transition ${settings.visualStyle === VisualStyle.SIMPLE ? 'bg-white dark:bg-gray-600 shadow text-primary' : 'text-gray-500'}`}
                  >
                    极简
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">时间单位</span>
                <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                  <button
                    onClick={() => handleChange('timeUnit', TimeUnit.MINUTES)}
                    className={`px-3 py-1 text-sm rounded-md transition ${settings.timeUnit === TimeUnit.MINUTES ? 'bg-white dark:bg-gray-600 shadow text-primary' : 'text-gray-500'}`}
                  >
                    仅分
                  </button>
                  <button
                    onClick={() => handleChange('timeUnit', TimeUnit.SECONDS)}
                    className={`px-3 py-1 text-sm rounded-md transition ${settings.timeUnit === TimeUnit.SECONDS ? 'bg-white dark:bg-gray-600 shadow text-primary' : 'text-gray-500'}`}
                  >
                    分+秒
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Automation */}
          <section>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">自动化</h3>
            <div className="space-y-2">
               <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-gray-700 dark:text-gray-300">自动开始休息</span>
                  <input 
                    type="checkbox" 
                    checked={settings.autoStartBreaks}
                    onChange={(e) => handleChange('autoStartBreaks', e.target.checked)}
                    className="accent-primary w-5 h-5"
                  />
               </label>
               <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-gray-700 dark:text-gray-300">自动开始专注</span>
                  <input 
                    type="checkbox" 
                    checked={settings.autoStartPomodoros}
                    onChange={(e) => handleChange('autoStartPomodoros', e.target.checked)}
                    className="accent-primary w-5 h-5"
                  />
               </label>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default SettingsModal;