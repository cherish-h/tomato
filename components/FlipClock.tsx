import React, { memo } from 'react';
import { VisualStyle, TimeUnit } from '../types';

interface FlipClockProps {
  seconds: number;
  visualStyle: VisualStyle;
  timeUnit: TimeUnit;
  isDarkMode: boolean;
}

const formatTime = (totalSeconds: number) => {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return { m, s };
};

const NumberCard = ({ number, label }: { number: number; label?: string }) => {
  const numStr = number.toString().padStart(2, '0');
  
  return (
    <div className="flex flex-col items-center mx-2">
      <div className="relative bg-white dark:bg-darkcard text-gray-800 dark:text-gray-100 rounded-lg shadow-lg text-6xl md:text-9xl font-mono font-bold p-4 md:p-8 min-w-[80px] md:min-w-[160px] text-center transition-colors duration-300">
        {numStr}
        {/* Flip Line Overlay for 'Flip' style aesthetic even if static */}
        <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gray-200 dark:bg-gray-600 opacity-50"></div>
      </div>
      {label && <span className="text-sm mt-2 text-gray-500 uppercase tracking-widest">{label}</span>}
    </div>
  );
};

const SimpleCard = ({ number }: { number: number }) => {
    const numStr = number.toString().padStart(2, '0');
    return (
        <span className="font-mono tabular-nums tracking-wider text-7xl md:text-[10rem] font-light text-gray-800 dark:text-gray-100 transition-colors duration-300">
            {numStr}
        </span>
    )
}

const FlipClock: React.FC<FlipClockProps> = memo(({ seconds, visualStyle, timeUnit }) => {
  const { m, s } = formatTime(seconds);

  if (visualStyle === VisualStyle.SIMPLE) {
      return (
          <div className="flex items-center justify-center">
              <SimpleCard number={m} />
              {timeUnit === TimeUnit.SECONDS && (
                  <>
                    <span className="text-4xl md:text-8xl text-gray-400 mb-4 md:mb-12 mx-2">:</span>
                    <SimpleCard number={s} />
                  </>
              )}
          </div>
      )
  }

  // FLIP STYLE (Simulated with cards)
  return (
    <div className="flex items-center justify-center">
      <NumberCard number={m} label="分钟" />
      {timeUnit === TimeUnit.SECONDS && (
        <>
            <div className="text-4xl md:text-6xl text-gray-300 dark:text-gray-600 mx-2 animate-pulse">:</div>
            <NumberCard number={s} label="秒" />
        </>
      )}
    </div>
  );
});

export default FlipClock;