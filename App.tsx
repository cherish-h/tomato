import React, { useState, useEffect, useRef, useCallback } from 'react';
import FlipClock from './components/FlipClock';
import TaskList from './components/TaskList';
import SettingsModal from './components/SettingsModal';
import Confetti from './components/Confetti';
import { SettingsIcon, Play, Pause, RotateCcw, Moon, Sun, BarChart2 } from './components/Icons';
import { TimerMode, DisplayMode, Settings, Task, SessionStats } from './types';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from './constants';
import { loadFromStorage, saveToStorage } from './services/storage';

const App: React.FC = () => {
  // --- State: Theme ---
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return loadFromStorage(STORAGE_KEYS.THEME, false);
  });

  // --- State: Settings ---
  const [settings, setSettings] = useState<Settings>(() => {
    return loadFromStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // --- State: Timer Core ---
  const [timerMode, setTimerMode] = useState<TimerMode>(TimerMode.FOCUS);
  const [timeLeft, setTimeLeft] = useState(settings.focusDuration * 60);
  const [isActive, setIsActive] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0); // For CountUp and Realtime logic
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);

  // --- State: Tasks ---
  const [tasks, setTasks] = useState<Task[]>(() => {
    return loadFromStorage(STORAGE_KEYS.TASKS, []);
  });
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  // --- State: Stats & Feedback ---
  const [stats, setStats] = useState<SessionStats>(() => {
    return loadFromStorage(STORAGE_KEYS.STATS, { totalFocusTime: 0, totalSessions: 0, currentStreak: 0 });
  });
  const [showConfetti, setShowConfetti] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  
  // Real-time tracking accumulator (session based, doesn't reset on pause, resets on manual reset)
  const [realtimeSessionDuration, setRealtimeSessionDuration] = useState(0);

  const timerRef = useRef<number | null>(null);

  // --- Effects ---

  // Theme Toggle
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    saveToStorage(STORAGE_KEYS.THEME, isDarkMode);
  }, [isDarkMode]);

  // Save Persistence
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TASKS, tasks);
  }, [tasks]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.STATS, stats);
  }, [stats]);

  // --- Timer Logic ---

  const getTargetDuration = useCallback(() => {
    switch (timerMode) {
      case TimerMode.FOCUS: return settings.focusDuration * 60;
      case TimerMode.SHORT_BREAK: return settings.shortBreakDuration * 60;
      case TimerMode.LONG_BREAK: return settings.longBreakDuration * 60;
      default: return 25 * 60;
    }
  }, [timerMode, settings]);

  // Reset timer when settings change or mode changes (if not active)
  useEffect(() => {
    if (!isActive && !timerRef.current) {
       setTimeLeft(getTargetDuration());
       setElapsedTime(0);
       setRealtimeSessionDuration(0);
    }
  }, [settings.focusDuration, settings.shortBreakDuration, settings.longBreakDuration, timerMode, isActive, getTargetDuration]);


  const handleTimerComplete = useCallback(() => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;

    if (timerMode === TimerMode.FOCUS) {
      setShowConfetti(true);
      // Update Stats
      const duration = getTargetDuration();
      setStats(prev => ({
          ...prev,
          totalSessions: prev.totalSessions + 1,
          totalFocusTime: prev.totalFocusTime + (settings.displayMode === DisplayMode.COUNTUP ? elapsedTime : duration)
      }));

      // Update Active Task
      if (activeTaskId) {
        setTasks(prev => prev.map(t => 
            t.id === activeTaskId 
            ? { ...t, completedPomodoros: t.completedPomodoros + 1 } 
            : t
        ));
      }
    }

    // Auto-switch logic could go here based on settings
    if (settings.autoStartBreaks && timerMode === TimerMode.FOCUS) {
        const nextMode = (stats.totalSessions + 1) % settings.longBreakInterval === 0 ? TimerMode.LONG_BREAK : TimerMode.SHORT_BREAK;
        switchMode(nextMode);
        setIsActive(true);
    } else if (settings.autoStartPomodoros && timerMode !== TimerMode.FOCUS) {
        switchMode(TimerMode.FOCUS);
        setIsActive(true);
    }

  }, [timerMode, activeTaskId, getTargetDuration, settings, elapsedTime, stats.totalSessions]);


  useEffect(() => {
    if (isActive) {
      timerRef.current = window.setInterval(() => {
        setRealtimeSessionDuration(prev => prev + 1);

        if (settings.displayMode === DisplayMode.COUNTDOWN) {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    handleTimerComplete();
                    return 0;
                }
                return prev - 1;
            });
        } else {
            // Count up or Realtime
            setElapsedTime(prev => {
                // If it's a "Count up" mode used as a timer, we might want to check limit?
                // Usually Count Up just goes on. But if we want to respect the 'duration' as a limit:
                // For now, let's let count up run indefinitely, but maybe notify at target.
                // However, strictly adhering to Pomodoro, CountDown is best.
                // If Realtime progress, we rely on Elapsed.
                
                // If using CountUp as a way to finish a session:
                const target = getTargetDuration();
                if (settings.displayMode === DisplayMode.REALTIME && prev + 1 >= target) {
                     handleTimerComplete();
                }
                return prev + 1;
            });
        }
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, settings.displayMode, handleTimerComplete, getTargetDuration]);


  // --- Actions ---

  const toggleTimer = () => {
    if (!isActive) {
        setSessionStartTime(new Date());
    }
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(getTargetDuration());
    setElapsedTime(0);
    setRealtimeSessionDuration(0);
    setSessionStartTime(null);
  };

  const switchMode = (mode: TimerMode) => {
    setTimerMode(mode);
    setIsActive(false);
    setElapsedTime(0);
    setRealtimeSessionDuration(0);
    // setTimeLeft handled by useEffect
  };

  // --- Task Actions ---

  const addTask = (title: string, est: number) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title,
      completed: false,
      estimatedPomodoros: est,
      completedPomodoros: 0,
    };
    setTasks([...tasks, newTask]);
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
    if (activeTaskId === id) setActiveTaskId(null);
  };

  const toggleTaskComplete = (id: string) => {
      setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  // --- Render Helpers ---

  const formatSecondsToMMSS = (seconds: number) => {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getDisplayTime = () => {
      if (settings.displayMode === DisplayMode.COUNTDOWN) return timeLeft;
      return elapsedTime; 
  };

  // Realtime view calculation
  const getRealtimeProgress = () => {
      const total = getTargetDuration();
      const current = elapsedTime;
      const pct = Math.min(100, (current / total) * 100);
      
      const startTimeStr = sessionStartTime ? sessionStartTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--';
      const endTime = sessionStartTime ? new Date(sessionStartTime.getTime() + total * 1000) : null;
      const endTimeStr = endTime ? endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--';

      return { pct, startTimeStr, endTimeStr };
  };

  const rtData = getRealtimeProgress();

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 
      ${timerMode === TimerMode.FOCUS ? 'bg-red-50 dark:bg-darkbg' : ''}
      ${timerMode === TimerMode.SHORT_BREAK ? 'bg-teal-50 dark:bg-darkbg' : ''}
      ${timerMode === TimerMode.LONG_BREAK ? 'bg-blue-50 dark:bg-darkbg' : ''}
    `}>
      <Confetti active={showConfetti} onComplete={() => setShowConfetti(false)} />

      {/* Top Bar */}
      <header className="p-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold shadow-lg">
                P
            </div>
            <h1 className="text-xl font-bold tracking-tight hidden md:block dark:text-gray-100">极简番茄</h1>
        </div>
        
        <div className="flex gap-4">
           {/* Stat Trigger */}
           <button 
                onClick={() => setShowStatsModal(true)}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition text-gray-600 dark:text-gray-300 relative group"
                title="专注统计"
            >
                <BarChart2 size={22} />
                {isActive && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>
                )}
            </button>

          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition text-gray-600 dark:text-gray-300"
          >
            {isDarkMode ? <Sun size={22} /> : <Moon size={22} />}
          </button>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition text-gray-600 dark:text-gray-300"
          >
            <SettingsIcon size={22} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center relative p-4">
        
        {/* Mode Switcher */}
        <div className="flex bg-gray-200/50 dark:bg-white/5 p-1 rounded-full mb-8 backdrop-blur-sm z-10">
          {[
            { id: TimerMode.FOCUS, label: '专注' },
            { id: TimerMode.SHORT_BREAK, label: '短休' },
            { id: TimerMode.LONG_BREAK, label: '长休' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => switchMode(m.id)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                timerMode === m.id
                  ? 'bg-white dark:bg-gray-700 shadow-md text-primary dark:text-white transform scale-105'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* The Clock */}
        <div className="mb-12 relative z-10">
            {settings.displayMode === DisplayMode.REALTIME ? (
                <div className="flex flex-col items-center justify-center">
                    <div className="relative w-64 h-64 md:w-80 md:h-80 flex items-center justify-center">
                         {/* Circular Progress */}
                         <svg className="w-full h-full transform -rotate-90">
                             <circle
                                cx="50%" cy="50%" r="48%"
                                className="stroke-gray-200 dark:stroke-gray-700 fill-none"
                                strokeWidth="8"
                             />
                             <circle
                                cx="50%" cy="50%" r="48%"
                                className="stroke-primary fill-none transition-all duration-1000 ease-linear"
                                strokeWidth="8"
                                strokeDasharray="301.59" // 2 * pi * 48
                                strokeDashoffset={301.59 * (1 - rtData.pct / 100)}
                                strokeLinecap="round"
                             />
                         </svg>
                         <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-800 dark:text-gray-100">
                             <span className="text-5xl font-mono font-bold">{formatSecondsToMMSS(elapsedTime)}</span>
                             <span className="text-sm mt-2 text-gray-500 dark:text-gray-400">已进行</span>
                         </div>
                    </div>
                    <div className="mt-6 flex gap-8 text-sm text-gray-500 dark:text-gray-400 font-mono">
                        <div>
                            <span className="block text-xs uppercase tracking-wide opacity-75">开始</span>
                            <span>{rtData.startTimeStr}</span>
                        </div>
                        <div>
                            <span className="block text-xs uppercase tracking-wide opacity-75">结束</span>
                            <span>{rtData.endTimeStr}</span>
                        </div>
                    </div>
                </div>
            ) : (
                <FlipClock 
                    seconds={getDisplayTime()} 
                    visualStyle={settings.visualStyle} 
                    timeUnit={settings.timeUnit}
                    isDarkMode={isDarkMode}
                />
            )}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-8 mb-12 z-10">
          <button
            onClick={toggleTimer}
            className={`w-20 h-20 rounded-[2rem] flex items-center justify-center text-white shadow-xl transition-all hover:scale-105 active:scale-95 ${
              isActive ? 'bg-amber-400' : 'bg-primary'
            }`}
          >
            {isActive ? <Pause size={36} fill="currentColor" /> : <Play size={36} fill="currentColor" className="ml-1" />}
          </button>
          
          <button
            onClick={resetTimer}
            className="w-14 h-14 rounded-2xl bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center shadow-lg transition-all hover:scale-105 active:scale-95 hover:bg-gray-300 dark:hover:bg-gray-600"
          >
            <RotateCcw size={24} />
          </button>
        </div>

        {/* Active Task Display (if any) */}
        {activeTaskId && (
            <div className="mb-8 px-4 py-2 bg-white/50 dark:bg-gray-800/50 backdrop-blur rounded-lg border border-primary/20 text-primary font-medium flex items-center gap-2 max-w-sm truncate animate-fade-in">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                正在进行: {tasks.find(t => t.id === activeTaskId)?.title}
            </div>
        )}

      </main>

      {/* Task Sidebar / Bottom Panel */}
      <section className="bg-gray-50/80 dark:bg-black/20 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 p-4 max-h-[40vh] overflow-y-auto">
         <TaskList 
            tasks={tasks}
            activeTaskId={activeTaskId}
            onAddTask={addTask}
            onDeleteTask={deleteTask}
            onSelectTask={setActiveTaskId}
            onToggleComplete={toggleTaskComplete}
         />
      </section>

      {/* Stats Modal (Simple Overlay) */}
      {showStatsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowStatsModal(false)}>
              <div className="bg-white dark:bg-darkcard w-full max-w-sm rounded-2xl shadow-2xl p-6" onClick={e => e.stopPropagation()}>
                  <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white flex items-center gap-2">
                      <BarChart2 className="text-primary"/> 统计数据
                  </h2>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl text-center">
                          <div className="text-3xl font-bold text-gray-800 dark:text-white mb-1">
                              {Math.floor(realtimeSessionDuration / 60)}<span className="text-sm text-gray-400 font-normal">分</span>
                          </div>
                          <div className="text-xs text-gray-500 uppercase">本次连续专注</div>
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl text-center">
                          <div className="text-3xl font-bold text-gray-800 dark:text-white mb-1">
                              {stats.totalSessions}
                          </div>
                          <div className="text-xs text-gray-500 uppercase">累计完成番茄</div>
                      </div>
                  </div>

                  <div className="bg-primary/10 rounded-xl p-4 mb-4">
                      <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-gray-600 dark:text-gray-300">总专注时长</span>
                          <span className="font-mono font-bold text-primary">
                              {Math.floor(stats.totalFocusTime / 60)} 分钟
                          </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div className="bg-primary h-2 rounded-full" style={{width: `${Math.min(100, stats.totalFocusTime / 60)}%`}}></div>
                      </div>
                  </div>
                  
                  <div className="text-center text-xs text-gray-400">
                      数据保存在本地，清除浏览器缓存将丢失。
                  </div>
              </div>
          </div>
      )}

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={setSettings}
      />
    </div>
  );
};

export default App;