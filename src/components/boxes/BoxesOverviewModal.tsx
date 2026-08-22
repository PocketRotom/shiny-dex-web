"use client";

import React from "react";
import { X, CheckCircle2 } from "lucide-react";

interface BoxesOverviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBox: number;
  totalBoxes: number;
  boxTitles: string[];
  boxCounts: { caught: number; total: number }[];
  onSelectBox: (boxIndex: number) => void;
}

export function BoxesOverviewModal({
  isOpen,
  onClose,
  currentBox,
  totalBoxes,
  boxTitles,
  boxCounts,
  onSelectBox,
}: BoxesOverviewModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">All PC Boxes</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Click any box to jump directly to it</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Boxes Grid */}
        <div className="p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {Array.from({ length: totalBoxes }, (_, i) => {
            const boxIndex = i + 1;
            const title = boxTitles[i] || `Box ${boxIndex}`;
            const count = boxCounts[i] || { caught: 0, total: 30 };
            const percent = count.total > 0 ? Math.round((count.caught / count.total) * 100) : 0;
            const isCompleted = count.caught >= count.total && count.total > 0;
            const isCurrent = boxIndex === currentBox;

            return (
              <button
                key={boxIndex}
                onClick={() => {
                  onSelectBox(boxIndex);
                  onClose();
                }}
                className={`flex flex-col p-3.5 rounded-2xl border text-left transition-all hover:scale-105 active:scale-95 ${
                  isCurrent
                    ? "bg-amber-500/10 border-amber-500 dark:bg-amber-500/15 ring-2 ring-amber-400"
                    : isCompleted
                    ? "bg-emerald-500/10 border-emerald-500/40 hover:border-emerald-500"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/70 hover:border-slate-400"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                    Box {boxIndex}
                  </span>
                  {isCompleted && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  )}
                </div>

                <span className="text-sm font-bold text-slate-900 dark:text-white truncate mb-2">
                  {title}
                </span>

                {/* Progress bar */}
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mb-1.5">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isCompleted
                        ? "bg-emerald-500"
                        : "bg-gradient-to-r from-amber-500 to-emerald-500"
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <span>{count.caught}/{count.total}</span>
                  <span className={percent > 0 ? "text-emerald-600 dark:text-emerald-400 font-bold" : ""}>
                    {percent}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
