import { Settings, VisualStyle, TimeUnit, DisplayMode } from './types';

export const DEFAULT_SETTINGS: Settings = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  longBreakInterval: 4,
  visualStyle: VisualStyle.FLIP,
  timeUnit: TimeUnit.SECONDS,
  displayMode: DisplayMode.COUNTDOWN,
};

export const STORAGE_KEYS = {
  TASKS: 'zenpomodoro_tasks',
  SETTINGS: 'zenpomodoro_settings',
  STATS: 'zenpomodoro_stats',
  THEME: 'zenpomodoro_theme',
};