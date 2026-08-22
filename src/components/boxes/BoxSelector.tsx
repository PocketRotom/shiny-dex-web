"use client";

import React from "react";
import { ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";

interface BoxSelectorProps {
  currentBox: number;
  totalBoxes: number;
  boxTitles: string[];
  boxCounts: { caught: number; total: number }[];
  onSelectBox: (boxIndex: number) => void;
  onOpenOverview: () => void;
}

export function BoxSelector({
  currentBox,
  totalBoxes,
  boxTitles,
  boxCounts,
  onSelectBox,
  onOpenOverview,
}: BoxSelectorProps) {
  const currentCount = boxCounts[currentBox - 1] || { caught: 0, total: 30 };
  const currentPercent =
    currentCount.total > 0
      ? Math.round((currentCount.caught / currentCount.total) * 100)
      : 0;

  const handlePrev = () => {
    onSelectBox(currentBox === 1 ? totalBoxes : currentBox - 1);
  };

  const handleNext = () => {
    onSelectBox(currentBox === totalBoxes ? 1 : currentBox + 1);
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
      {/* Box Navigation Buttons & Title */}
      <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
        <button
          onClick={handlePrev}
          className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700/60"
          title="Previous Box (or Left Arrow key)"
          aria-label="Previous Box"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Dropdown Selector */}
        <div className="relative flex-1 sm:w-64">
          <select
            value={currentBox}
            onChange={(e) => onSelectBox(parseInt(e.target.value, 10))}
            className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold text-sm sm:text-base py-2 px-3 rounded-xl appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            {boxTitles.map((title, idx) => {
              const count = boxCounts[idx] || { caught: 0, total: 30 };
              return (
                <option key={idx} value={idx + 1}>
                  Box {idx + 1}: {title} ({count.caught}/{count.total})
                </option>
              );
            })}
          </select>
        </div>

        <button
          onClick={handleNext}
          className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700/60"
          title="Next Box (or Right Arrow key)"
          aria-label="Next Box"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Progress & Overview Button */}
      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
        {/* Current Box Progress Bar */}
        <div className="flex items-center gap-2.5 flex-1 sm:flex-initial">
          <div className="w-28 sm:w-36 h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${currentPercent}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
            {currentCount.caught}/{currentCount.total} ({currentPercent}%)
          </span>
        </div>

        {/* Overview Modal Trigger */}
        <button
          onClick={onOpenOverview}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 border border-amber-500/30 text-xs font-bold transition-colors whitespace-nowrap"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>All Boxes</span>
        </button>
      </div>
    </div>
  );
}
