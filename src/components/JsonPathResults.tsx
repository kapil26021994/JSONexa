import React, { useState, useMemo } from 'react';
import { JsonPathResult } from '../utils/jsonPath';
import { Copy, Check, AlertCircle, Braces, List, ArrowUpRight, X } from 'lucide-react';

interface JsonPathResultsProps {
  query: string;
  result: JsonPathResult;
  isJsonValid: boolean;
  hasInput: boolean;
  onApplyToEditor?: (jsonText: string) => void;
  fallbackQuery?: string;
  fallbackCount?: number;
  onSelectQuery?: (q: string) => void;
  onClose?: () => void;
  className?: string;
}

export const JsonPathResults: React.FC<JsonPathResultsProps> = ({
  query,
  result,
  isJsonValid,
  hasInput,
  onApplyToEditor,
  fallbackQuery,
  fallbackCount = 0,
  onSelectQuery,
  onClose,
  className = '',
}) => {
  const [viewMode, setViewMode] = useState<'json' | 'list'>('json');
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedItemKey, setCopiedItemKey] = useState<string | null>(null);

  const extractedJsonText = useMemo(() => {
    const values = result.matches.map((m) => m.value);
    try {
      return JSON.stringify(values, null, 2);
    } catch {
      return '[]';
    }
  }, [result.matches]);

  const handleCopyAll = () => {
    navigator.clipboard.writeText(extractedJsonText);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1800);
  };

  const handleCopyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedItemKey(key);
    setTimeout(() => setCopiedItemKey(null), 1500);
  };

  if (!query.trim()) return null;

  return (
    <div className={`flex flex-col bg-[#FAF8F5] dark:bg-[#121214] ${className}`}>
      {/* Header Bar */}
      <div className="px-3 py-1.5 bg-[#F3EFE8] dark:bg-[#222226] border-b border-[#E4DFD5] dark:border-[#323238] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-display font-bold text-[#18181B] dark:text-[#FAFAFA]">
            Extracted Output
          </span>

          {/* View Switcher */}
          {isJsonValid && hasInput && !result.error && result.matches.length > 0 && (
            <div className="flex items-center bg-[#FFFFFF] dark:bg-[#18181B] border border-[#DDD6CA] dark:border-[#3F3F46] p-0.5 rounded-md">
              <button
                onClick={() => setViewMode('json')}
                className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                  viewMode === 'json'
                    ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]'
                }`}
              >
                <Braces className="w-3 h-3" />
                <span>JSON</span>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]'
                }`}
              >
                <List className="w-3 h-3" />
                <span>Paths</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {isJsonValid && hasInput && !result.error && result.matches.length > 0 && (
            <>
              <button
                onClick={handleCopyAll}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#FAF8F5] dark:hover:bg-[#323238] border border-[#DDD6CA] dark:border-[#3F3F46] text-[11px] font-semibold text-[#18181B] dark:text-[#FAFAFA] transition-colors cursor-pointer"
                title="Copy extracted JSON results"
              >
                {copiedAll ? (
                  <>
                    <Check className="w-3 h-3 text-[#15803D] dark:text-[#34D399]" />
                    <span className="text-[#15803D] dark:text-[#34D399]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-[#52525B] dark:text-[#A1A1AA]" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>

              {onApplyToEditor && (
                <button
                  onClick={() => onApplyToEditor(extractedJsonText)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white text-[11px] font-semibold transition-colors cursor-pointer"
                  title="Replace editor contents with extracted JSON"
                >
                  <ArrowUpRight className="w-3 h-3" />
                  <span className="hidden sm:inline">Load in Editor</span>
                  <span className="sm:hidden">Extract</span>
                </button>
              )}
            </>
          )}

          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded-md text-[#71717A] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA] hover:bg-[#E4DFD5]/60 dark:hover:bg-[#323238] transition-colors cursor-pointer"
              title="Close JSONPath results"
              aria-label="Close JSONPath results"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Results Body */}
      <div className="flex-1 overflow-auto p-2.5 sm:p-3 font-mono text-xs">
        {!hasInput ? (
          <div className="font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] px-3 py-2.5 rounded-lg">
            No JSON in the editor yet. Paste or upload JSON in the editor to evaluate this query.
          </div>
        ) : !isJsonValid ? (
          <div className="flex items-center gap-2 text-xs font-sans text-[#B45309] dark:text-[#FBBF24] bg-[#FFFBEB] dark:bg-[#451A03]/50 border border-[#FDE68A] dark:border-[#92400E] px-3 py-2 rounded-lg">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Fix JSON syntax errors before evaluating JSONPath expressions.</span>
          </div>
        ) : result.error ? (
          <div className="flex items-center gap-2 text-xs font-sans text-[#C81E3D] dark:text-[#FDA4AF] bg-[#FFF1F2] dark:bg-[#3B0D18] border border-[#FECDD3] dark:border-[#881337] px-3 py-2 rounded-lg">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{result.error}</span>
          </div>
        ) : result.matches.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 font-sans text-xs text-[#52525B] dark:text-[#A1A1AA] bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] px-3 py-2.5 rounded-lg">
            <span>
              No values matched <code className="font-mono text-[#18181B] dark:text-[#FAFAFA]">{result.normalizedQuery || query}</code>.
            </span>
            {fallbackQuery && fallbackCount > 0 && onSelectQuery && (
              <button
                type="button"
                onClick={() => onSelectQuery(fallbackQuery)}
                className="px-2.5 py-1 rounded-md bg-[#ECFDF5] dark:bg-[#064E3B]/60 text-[#15803D] dark:text-[#34D399] border border-[#A7F3D0] dark:border-[#065F46] font-mono text-xs font-semibold cursor-pointer hover:opacity-90 transition-opacity"
              >
                Try {fallbackQuery} ({fallbackCount} {fallbackCount === 1 ? 'match' : 'matches'})
              </button>
            )}
          </div>
        ) : viewMode === 'json' ? (
          <pre className="p-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] text-[#18181B] dark:text-[#FAFAFA] text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap break-words">
            {extractedJsonText}
          </pre>
        ) : (
          <div className="space-y-1.5">
            {result.matches.map((match, idx) => {
              const serialized = JSON.stringify(match.value);
              const pathKey = `path-${idx}`;
              const valKey = `val-${idx}`;
              return (
                <div
                  key={`${match.path}-${idx}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 p-2 rounded-lg bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238]"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 min-w-0 flex-1">
                    <span className="text-[#C81E3D] dark:text-[#FB7185] font-semibold shrink-0 break-all">
                      {match.path}
                    </span>
                    <span className="text-[#15803D] dark:text-[#34D399] break-all truncate sm:whitespace-normal">
                      {serialized}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleCopyText(pathKey, match.path)}
                      className="px-2 py-0.5 rounded bg-[#F3EFE8] dark:bg-[#27272A] hover:bg-[#E4DFD5] dark:hover:bg-[#323238] text-[10px] font-sans font-semibold text-[#18181B] dark:text-[#FAFAFA] cursor-pointer"
                    >
                      {copiedItemKey === pathKey ? 'Copied' : 'Path'}
                    </button>
                    <button
                      onClick={() =>
                        handleCopyText(
                          valKey,
                          typeof match.value === 'object' && match.value !== null
                            ? JSON.stringify(match.value, null, 2)
                            : String(match.value)
                        )
                      }
                      className="px-2 py-0.5 rounded bg-[#F3EFE8] dark:bg-[#27272A] hover:bg-[#E4DFD5] dark:hover:bg-[#323238] text-[10px] font-sans font-semibold text-[#18181B] dark:text-[#FAFAFA] cursor-pointer"
                    >
                      {copiedItemKey === valKey ? 'Copied' : 'Value'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
