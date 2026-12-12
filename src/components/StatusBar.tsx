import React from 'react';
import { ValidationResult } from '../types/json';
import { CheckCircle2, XCircle, Zap, ShieldCheck, LocateFixed } from 'lucide-react';

interface StatusBarProps {
  validationResult: ValidationResult;
  byteSize: number;
  nodeCount: number;
  executionTimeMs: number;
  displayMode?: 'standard' | 'compact';
  onToggleDisplayMode?: () => void;
  isValid?: boolean;
  onJumpToError?: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  validationResult,
  byteSize,
  nodeCount,
  executionTimeMs,
  displayMode,
  onToggleDisplayMode,
  isValid,
  onJumpToError
}) => {
  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Build compact inline context around the offending character for the status bar
  const renderInlinePointer = () => {
    const snippet = validationResult.snippet;
    if (!snippet) return null;

    const { lineText, pointerOffset, offendingChar } = snippet;
    const contextBefore = 10;
    const contextAfter = 10;
    const start = Math.max(0, pointerOffset - contextBefore);
    const end = Math.min(lineText.length, pointerOffset + 1 + contextAfter);
    const before = (start > 0 ? '…' : '') + lineText.slice(start, pointerOffset);
    const target = pointerOffset < lineText.length ? lineText[pointerOffset] : '';
    const after =
      (pointerOffset + 1 <= end ? lineText.slice(pointerOffset + 1, end) : '') +
      (end < lineText.length ? '…' : '');

    return (
      <button
        type="button"
        onClick={onJumpToError}
        disabled={!onJumpToError}
        title={`Jump to Line ${validationResult.line}, Col ${validationResult.column} (offending token: ${offendingChar})`}
        className={`hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#FFFFFF] dark:bg-[#18181B] border border-[#FECDD3] dark:border-[#881337] text-[11px] font-mono text-[#18181B] dark:text-[#FAFAFA] whitespace-nowrap transition-colors ${
          onJumpToError ? 'hover:border-[#C81E3D] dark:hover:border-[#FB7185] cursor-pointer' : ''
        }`}
      >
        <span className="text-[10px] font-sans font-semibold text-[#9F1239] dark:text-[#FDA4AF] uppercase tracking-wider">
          Ptr
        </span>
        <span className="whitespace-pre text-[#52525B] dark:text-[#A1A1AA]">
          {before}
          {target ? (
            <mark className="bg-[#C81E3D] dark:bg-[#E11D48] text-white font-bold px-0.5 rounded-xs mx-px">
              {target}
            </mark>
          ) : (
            <mark className="bg-[#C81E3D] dark:bg-[#E11D48] text-white font-bold px-1 rounded-xs mx-px text-[10px]">
              EOF
            </mark>
          )}
          {after}
        </span>
      </button>
    );
  };

  return (
    <footer className="bg-[#F3EFE8] dark:bg-[#222226] border-t border-[#E4DFD5] dark:border-[#323238] px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs text-[#52525B] dark:text-[#A1A1AA] flex flex-wrap items-center justify-between gap-2 sm:gap-3 select-none font-mono tabular-nums transition-colors z-20">
      {/* Left: Validation Status & Metrics */}
      <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
        {validationResult.isValid ? (
          <div className="flex items-center gap-1.5 text-[#15803D] dark:text-[#34D399] font-semibold text-[11px] sm:text-xs">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Valid JSON</span>
          </div>
        ) : !validationResult.error ? (
          <div className="flex items-center gap-1.5 text-[#52525B] dark:text-[#A1A1AA] font-medium text-[11px]">
            <span>Ready</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="flex items-center gap-1.5 text-[#C81E3D] dark:text-[#FB7185] font-semibold text-[11px] sm:text-xs">
              <XCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Invalid JSON</span>
            </div>

            {validationResult.line !== undefined && validationResult.column !== undefined && (
              <button
                type="button"
                onClick={onJumpToError}
                disabled={!onJumpToError}
                title="Jump to syntax error line and column"
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFF1F2] dark:bg-[#3B0D18] border border-[#FECDD3] dark:border-[#881337] text-[#9F1239] dark:text-[#FDA4AF] font-mono text-[11px] font-semibold transition-colors ${
                  onJumpToError ? 'hover:bg-[#FFE4E6] dark:hover:bg-[#4C0519] cursor-pointer' : ''
                }`}
              >
                <LocateFixed className="w-3 h-3 shrink-0" />
                <span>
                  Ln {validationResult.line}, Col {validationResult.column}
                </span>
                {validationResult.position !== undefined && (
                  <span className="hidden sm:inline opacity-80">
                    · Pos {validationResult.position}
                  </span>
                )}
              </button>
            )}

            {renderInlinePointer()}
          </div>
        )}

        <span aria-hidden="true" className="text-[#D4CEC2] dark:text-[#3F3F46] hidden sm:inline">·</span>

        {/* File Size */}
        <div className="flex items-center gap-1 text-[11px]">
          <span className="text-[#71717A] dark:text-[#A1A1AA]">Size:</span>
          <span className="font-semibold text-[#18181B] dark:text-[#FAFAFA]">{formatBytes(byteSize)}</span>
        </div>

        <span aria-hidden="true" className="text-[#D4CEC2] dark:text-[#3F3F46] hidden sm:inline">·</span>

        {/* Node Count */}
        <div className="flex items-center gap-1 text-[11px]">
          <span className="text-[#71717A] dark:text-[#A1A1AA]">Nodes:</span>
          <span className="font-semibold text-[#18181B] dark:text-[#FAFAFA]">{nodeCount}</span>
        </div>

        {/* Display Mode Toggle Button */}
        {isValid && onToggleDisplayMode && displayMode && (
          <>
            <span aria-hidden="true" className="text-[#D4CEC2] dark:text-[#3F3F46] hidden sm:inline">·</span>
            <button
              onClick={onToggleDisplayMode}
              title="Switch between standard formatting and compact minification display"
              className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#FFF1F2] dark:bg-[#3B0D18] hover:bg-[#FFE4E6] dark:hover:bg-[#4C0519] text-[#BE123C] dark:text-[#FDA4AF] transition-colors cursor-pointer text-[10px] sm:text-xs font-semibold border border-[#FECDD3] dark:border-[#881337] whitespace-nowrap shrink-0"
            >
              <span>View:</span>
              <span>{displayMode === 'standard' ? 'Standard' : 'Compact'}</span>
            </button>
          </>
        )}
      </div>

      {/* Right: Execution Speed & Browser Privacy Indicator */}
      <div className="flex items-center gap-2.5 sm:gap-3 text-[10px] sm:text-[11px] shrink-0">
        <div className="flex items-center gap-1 text-[#B45309] dark:text-[#FBBF24]">
          <Zap className="w-3 h-3 fill-current shrink-0" />
          <span>{executionTimeMs.toFixed(1)} ms</span>
        </div>

        <span aria-hidden="true" className="text-[#D4CEC2] dark:text-[#3F3F46] hidden sm:inline">·</span>

        <div className="hidden sm:flex items-center gap-1 text-[#15803D] dark:text-[#34D399] font-medium">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>Client Isolated</span>
        </div>
      </div>
    </footer>
  );
};
