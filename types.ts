export enum TimerMode {
  FOCUS = 'FOCUS',
  SHORT_BREAK = 'SHORT_BREAK',
  LONG_BREAK = 'LONG_BREAK',
}

export enum DisplayMode {
  COUNTDOWN = 'COUNTDOWN', // 倒计时
  COUNTUP = 'COUNTUP',     // 正计时
  REALTIME = 'REALTIME',   // 实时进度
}

export enum VisualStyle {
  FLIP = 'FLIP',       // 翻页效果
  SIMPLE = 'SIMPLE',   // 数字变化
}

export enum TimeUnit {
  SECONDS = 'SECONDS', // 显示秒
  MINUTES = 'MINUTES', // 只显示分
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  estimatedPomodoros: number;
  completedPomodoros: number;
}

export interface Settings {
  focusDuration: number; // minutes
  shortBreakDuration: number; // minutes
  longBreakDuration: number; // minutes
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  longBreakInterval: number;
  visualStyle: VisualStyle;
  timeUnit: TimeUnit;
  displayMode: DisplayMode;
}

export interface SessionStats {
  totalFocusTime: number; // seconds
  totalSessions: number;
  currentStreak: number;
}