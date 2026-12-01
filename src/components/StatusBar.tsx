import React from 'react';
import { ValidationResult } from '../types/json';
import { CheckCircle2, XCircle, Zap, ShieldCheck } from 'lucide-react';

interface StatusBarProps {
  validationResult: ValidationResult;
  byteSize: number;
  nodeCount: number;
  executionTimeMs: number;
  displayMode?: 'standard' | 'compact';
  onToggleDisplayMode?: () => void;
  isValid?: boolean;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  validationResult,
  byteSize,
  nodeCount,
  executionTimeMs,
  displayMode,
  onToggleDisplayMode,
  isValid
}) => {
  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <footer className="bg-neutral-100 dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 px-2.5 sm:px-4 py-1.5 text-[11px] sm:text-xs text-neutral-600 dark:text-neutral-400 flex flex-wrap items-center justify-between gap-2 sm:gap-3 select-none font-mono transition-colors z-30">
      {/* Left: Validation Status Pill */}
      <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
        {validationResult.isValid ? (
          <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/60 px-2 sm:px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/80 text-[10px] sm:text-xs">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>✓ Valid</span>
          </div>
        ) : !validationResult.error ? (
          <div className="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400 font-medium bg-neutral-200/70 dark:bg-neutral-800 px-2 sm:px-2.5 py-0.5 rounded-full border border-neutral-300 dark:border-neutral-700 text-[10px] sm:text-[11px]">
            <span>Ready</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-red-700 dark:text-red-400 font-semibold bg-red-50 dark:bg-red-950/60 px-2 sm:px-2.5 py-0.5 rounded-full border border-red-200 dark:border-red-800/80 text-[10px] sm:text-xs">
            <XCircle className="w-3.5 h-3.5 shrink-0" />
            <span>
              Invalid JSON
              {validationResult.line && <span className="opacity-90"> (L{validationResult.line}:C{validationResult.column})</span>}
            </span>
          </div>
        )}

        <div className="h-3 w-[1px] bg-neutral-300 dark:bg-neutral-700 hidden sm:block" />

        {/* File Size */}
        <div className="flex items-center gap-1 text-[11px]">
          <span className="text-neutral-400">Size:</span>
          <span className="font-bold text-neutral-800 dark:text-neutral-200">{formatBytes(byteSize)}</span>
        </div>

        <div className="h-3 w-[1px] bg-neutral-300 dark:bg-neutral-700 hidden sm:block" />

        {/* Node Count */}
        <div className="flex items-center gap-1 text-[11px]">
          <span className="text-neutral-400">Nodes:</span>
          <span className="font-bold text-neutral-800 dark:text-neutral-200">{nodeCount}</span>
        </div>

        {/* Display Mode Toggle Button */}
        {isValid && onToggleDisplayMode && displayMode && (
          <>
            <div className="h-3 w-[1px] bg-neutral-300 dark:bg-neutral-700 hidden sm:block" />
            <button
              onClick={onToggleDisplayMode}
              title="Switch between standard formatting and compact minification display"
              className="flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 text-indigo-700 dark:text-indigo-300 transition-colors cursor-pointer text-[10px] sm:text-xs font-semibold border border-indigo-200 dark:border-indigo-800/80"
            >
              <span>View:</span>
              <span className="uppercase">{displayMode}</span>
            </button>
          </>
        )}
      </div>

      {/* Right: Execution Speed & Browser Privacy Indicator */}
      <div className="flex items-center gap-2.5 sm:gap-3 text-[10px] sm:text-[11px] shrink-0">
        <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
          <Zap className="w-3 h-3 fill-current shrink-0" />
          <span>{executionTimeMs.toFixed(1)} ms</span>
        </div>

        <div className="h-3 w-[1px] bg-neutral-300 dark:bg-neutral-700 hidden sm:block" />

        <div className="hidden sm:flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>Client Isolated</span>
        </div>
      </div>
    </footer>
  );
};
