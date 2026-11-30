import React from 'react';

/**
 * Transit-style progress visualization showing where the visitor sits
 * relative to the front of the queue:
 * ○ ○ ○ ● ○ ○
 */
export function QueueProgress({
  peopleAhead = 0,
  isServing = false,
  isCompleted = false,
  dark = false,
}) {
  const totalSlots = 6;

  // Map peopleAhead into an intuitive 6-node transit track from left (far) to right (serving)
  // Node 5 (rightmost) = Now Serving
  let activeIndex = 0;
  if (isCompleted || isServing) {
    activeIndex = totalSlots - 1;
  } else if (peopleAhead === 0) {
    activeIndex = totalSlots - 2; // Next up!
  } else if (peopleAhead === 1) {
    activeIndex = totalSlots - 3;
  } else if (peopleAhead <= 3) {
    activeIndex = 2;
  } else if (peopleAhead <= 6) {
    activeIndex = 1;
  } else {
    activeIndex = 0;
  }

  const stageLabels = ['Joined', 'In line', 'Moving up', 'Almost there', 'Next up', 'Your turn'];

  return (
    <div className="w-full" aria-label={`Queue progress: ${stageLabels[activeIndex]}`}>
      <div className="flex items-center justify-between gap-1.5">
        {Array.from({ length: totalSlots }).map((_, idx) => {
          const isCurrent = idx === activeIndex;
          const isPassed = idx < activeIndex;
          const isServingSlot = idx === totalSlots - 1;

          return (
            <React.Fragment key={idx}>
              <div className="flex flex-col items-center">
                <div
                  className={`flex items-center justify-center rounded-full transition-all duration-300 ${
                    isCurrent
                      ? isServingSlot
                        ? 'h-4 w-4 bg-emerald-500 ring-4 ring-emerald-500/25'
                        : 'h-3.5 w-3.5 bg-blue-600 ring-4 ring-blue-600/20'
                      : isPassed
                        ? 'h-2.5 w-2.5 bg-blue-500/70'
                        : dark
                          ? 'h-2.5 w-2.5 border-2 border-slate-600 bg-transparent'
                          : 'h-2.5 w-2.5 border-2 border-slate-300 bg-white'
                  }`}
                />
              </div>
              {idx < totalSlots - 1 && (
                <div
                  className={`h-0.5 flex-1 rounded-full transition-colors duration-300 ${
                    idx < activeIndex
                      ? 'bg-blue-500/70'
                      : dark
                        ? 'bg-slate-700'
                        : 'bg-slate-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
      <div
        className={`mt-2 flex items-center justify-between text-[11px] font-medium ${
          dark ? 'text-slate-400' : 'text-slate-500'
        }`}
      >
        <span>Joined</span>
        <span
          className={
            isServing
              ? 'font-semibold text-emerald-600'
              : dark
                ? 'text-slate-200'
                : 'text-slate-700'
          }
        >
          {stageLabels[activeIndex]}
        </span>
        <span>Counter</span>
      </div>
    </div>
  );
}
