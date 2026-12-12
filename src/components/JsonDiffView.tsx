import React, { useState, useMemo } from 'react';
import {
  GitCompare,
  AlertCircle,
  Search,
  Zap,
  Trash2,
  CheckCircle2,
  FileCode
} from 'lucide-react';
import { formatJson, validateJson } from '../utils/jsonParser';
import { ErrorSnippet } from '../types/json';

interface JsonDiffViewProps {
  leftText: string;
  onLeftTextChange?: (text: string) => void;
}

type DiffFilter = 'all' | 'added' | 'removed' | 'modified';

export const JsonDiffView: React.FC<JsonDiffViewProps> = ({ leftText, onLeftTextChange }) => {
  const [rightText, setRightText] = useState(() => {
    if (!leftText.trim()) return '';
    try {
      const obj = JSON.parse(leftText);
      const modified = { ...obj, _lastUpdated: new Date().toISOString() };
      return JSON.stringify(modified, null, 2);
    } catch {
      return leftText;
    }
  });

  const [filter, setFilter] = useState<DiffFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobilePane, setMobilePane] = useState<'left' | 'right' | 'both'>('left');

  // Format Left JSON
  const handleFormatLeft = () => {
    try {
      const formatted = formatJson(leftText, '2');
      if (formatted.formattedText && onLeftTextChange) {
        onLeftTextChange(formatted.formattedText);
      }
    } catch {
      // Keep as is if invalid
    }
  };

  // Format Right JSON
  const handleFormatRight = () => {
    try {
      const formatted = formatJson(rightText, '2');
      if (formatted.formattedText) {
        setRightText(formatted.formattedText);
      }
    } catch {
      // Keep as is if invalid
    }
  };

  const diffResult = useMemo(() => {
    if (!leftText.trim() && !rightText.trim()) {
      return { error: 'Enter or paste JSON on both sides to compare differences.' };
    }
    if (!leftText.trim()) {
      return { error: 'Left JSON editor is empty.' };
    }
    if (!rightText.trim()) {
      return { error: 'Target JSON to compare against is empty. Paste a second JSON string to compare.' };
    }

    let leftObj: any = null;
    let rightObj: any = null;

    try {
      leftObj = JSON.parse(leftText);
    } catch {
      const validation = validateJson(leftText);
      const locText =
        validation.line !== undefined && validation.column !== undefined
          ? ` (Line ${validation.line}, Col ${validation.column})`
          : '';
      return {
        error: `Left JSON syntax error${locText}: ${validation.error || 'Invalid JSON'}`,
        snippet: validation.snippet as ErrorSnippet | undefined,
      };
    }

    try {
      rightObj = JSON.parse(rightText);
    } catch {
      const validation = validateJson(rightText);
      const locText =
        validation.line !== undefined && validation.column !== undefined
          ? ` (Line ${validation.line}, Col ${validation.column})`
          : '';
      return {
        error: `Target (Right) JSON syntax error${locText}: ${validation.error || 'Invalid JSON'}`,
        snippet: validation.snippet as ErrorSnippet | undefined,
      };
    }

    const differences: Array<{ path: string; leftVal: any; rightVal: any; status: 'added' | 'removed' | 'modified' }> = [];

    function compareObjects(l: any, r: any, path: string, depth = 1) {
      if (depth > 100) return;

      if (typeof l !== typeof r || Array.isArray(l) !== Array.isArray(r)) {
        differences.push({ path, leftVal: l, rightVal: r, status: 'modified' });
        return;
      }

      if (typeof l !== 'object' || l === null || r === null) {
        if (l !== r) {
          differences.push({ path, leftVal: l, rightVal: r, status: 'modified' });
        }
        return;
      }

      const keysL = Object.keys(l).filter((k) => k !== '__proto__' && k !== 'constructor');
      const keysR = Object.keys(r).filter((k) => k !== '__proto__' && k !== 'constructor');
      const allKeys = new Set([...keysL, ...keysR]);

      for (const k of allKeys) {
        const childPath = path === '$' ? `$.${k}` : `${path}.${k}`;
        if (!(k in l)) {
          differences.push({ path: childPath, leftVal: undefined, rightVal: r[k], status: 'added' });
        } else if (!(k in r)) {
          differences.push({ path: childPath, leftVal: l[k], rightVal: undefined, status: 'removed' });
        } else {
          compareObjects(l[k], r[k], childPath, depth + 1);
        }
      }
    }

    compareObjects(leftObj, rightObj, '$');
    return { differences };
  }, [leftText, rightText]);

  // Counts summary
  const counts = useMemo(() => {
    if (!diffResult.differences) return { added: 0, removed: 0, modified: 0, total: 0 };
    const added = diffResult.differences.filter((d) => d.status === 'added').length;
    const removed = diffResult.differences.filter((d) => d.status === 'removed').length;
    const modified = diffResult.differences.filter((d) => d.status === 'modified').length;
    return { added, removed, modified, total: diffResult.differences.length };
  }, [diffResult.differences]);

  // Filtered diff list
  const filteredDifferences = useMemo(() => {
    if (!diffResult.differences) return [];
    return diffResult.differences.filter((diff) => {
      if (filter !== 'all' && diff.status !== filter) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const pathMatch = diff.path.toLowerCase().includes(query);
        const leftMatch = diff.leftVal !== undefined && JSON.stringify(diff.leftVal).toLowerCase().includes(query);
        const rightMatch = diff.rightVal !== undefined && JSON.stringify(diff.rightVal).toLowerCase().includes(query);
        return pathMatch || leftMatch || rightMatch;
      }
      return true;
    });
  }, [diffResult.differences, filter, searchQuery]);

  return (
    <div className="flex flex-col h-full overflow-y-auto md:overflow-hidden bg-[#FFFFFF] dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA] transition-colors">
      {/* Diff Header Controls */}
      <div className="p-2.5 sm:p-3 border-b border-[#E4DFD5] dark:border-[#323238] bg-[#F3EFE8] dark:bg-[#222226] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 font-display font-semibold text-sm">
          <GitCompare className="w-4 h-4 text-[#C81E3D] dark:text-[#FB7185] shrink-0" />
          <span>JSON Diff &amp; Visual Comparison</span>
        </div>

        {/* Summary Metrics (Clean rectangular tabular badges) */}
        {diffResult.differences && (
          <div className="flex items-center gap-1.5 font-mono tabular-nums text-[10px] sm:text-[11px] flex-wrap">
            <span className="px-2 py-0.5 rounded-md bg-[#ECFDF5] dark:bg-[#064E3B]/60 text-[#15803D] dark:text-[#34D399] font-bold border border-[#A7F3D0] dark:border-[#065F46]">
              +{counts.added} Added
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[#FFF1F2] dark:bg-[#3B0D18] text-[#C81E3D] dark:text-[#FB7185] font-bold border border-[#FECDD3] dark:border-[#881337]">
              -{counts.removed} Removed
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[#FFFBEB] dark:bg-[#451A03]/60 text-[#B45309] dark:text-[#FBBF24] font-bold border border-[#FDE68A] dark:border-[#92400E]">
              ~{counts.modified} Modified
            </span>
          </div>
        )}
      </div>

      {/* Mobile Switcher (Screens < md) */}
      <div className="flex md:hidden px-3 pt-2">
        <div className="flex items-center gap-1 bg-[#F3EFE8] dark:bg-[#27272A] border border-[#E4DFD5] dark:border-[#3F3F46] p-0.5 rounded-lg text-xs w-full">
          <button
            onClick={() => setMobilePane('left')}
            className={`flex-1 py-1 px-2 rounded-md font-medium text-center transition-all cursor-pointer ${
              mobilePane === 'left'
                ? 'bg-[#FFFFFF] dark:bg-[#18181B] text-[#C81E3D] dark:text-[#FB7185] font-bold shadow-xs'
                : 'text-[#52525B] dark:text-[#A1A1AA]'
            }`}
          >
            Source (Left)
          </button>
          <button
            onClick={() => setMobilePane('right')}
            className={`flex-1 py-1 px-2 rounded-md font-medium text-center transition-all cursor-pointer ${
              mobilePane === 'right'
                ? 'bg-[#FFFFFF] dark:bg-[#18181B] text-[#C81E3D] dark:text-[#FB7185] font-bold shadow-xs'
                : 'text-[#52525B] dark:text-[#A1A1AA]'
            }`}
          >
            Target (Right)
          </button>
          <button
            onClick={() => setMobilePane('both')}
            className={`flex-1 py-1 px-2 rounded-md font-medium text-center transition-all cursor-pointer ${
              mobilePane === 'both'
                ? 'bg-[#FFFFFF] dark:bg-[#18181B] text-[#C81E3D] dark:text-[#FB7185] font-bold shadow-xs'
                : 'text-[#52525B] dark:text-[#A1A1AA]'
            }`}
          >
            Split View
          </button>
        </div>
      </div>

      {/* Side-by-side Editors Pane */}
      <div className="md:flex-1 grid grid-cols-1 md:grid-cols-2 gap-3 p-2.5 sm:p-3 md:overflow-hidden min-h-0">
        {/* Left Side JSON */}
        <div className={`flex-col h-full min-h-0 ${mobilePane === 'right' ? 'hidden md:flex' : 'flex'}`}>
          <div className="flex items-center justify-between mb-1.5 gap-2">
            <span className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] flex items-center gap-1.5 truncate">
              <FileCode className="w-3.5 h-3.5 text-[#52525B] dark:text-[#A1A1AA] shrink-0" />
              Source JSON (Left)
            </span>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={handleFormatLeft}
                className="px-2 py-1 sm:py-0.5 rounded bg-[#FFFFFF] hover:bg-[#F3EFE8] dark:bg-[#27272A] dark:hover:bg-[#323238] border border-[#DDD6CA] dark:border-[#3F3F46] text-[11px] font-medium text-[#18181B] dark:text-[#FAFAFA] transition-colors flex items-center gap-1 cursor-pointer"
                title="Format Left JSON"
                id="diff-format-left-btn"
              >
                <Zap className="w-3 h-3 text-[#C81E3D] dark:text-[#FB7185]" />
                Format
              </button>
              <button
                onClick={() => onLeftTextChange?.('')}
                className="px-2 py-1 sm:py-0.5 rounded bg-[#FFFFFF] hover:bg-[#F3EFE8] dark:bg-[#27272A] dark:hover:bg-[#323238] border border-[#DDD6CA] dark:border-[#3F3F46] text-[11px] font-medium text-[#18181B] dark:text-[#FAFAFA] transition-colors flex items-center gap-1 cursor-pointer"
                title="Clear Left JSON"
                id="diff-clear-left-btn"
              >
                <Trash2 className="w-3 h-3 text-[#71717A] dark:text-[#A1A1AA]" />
                Clear
              </button>
            </div>
          </div>

          <textarea
            value={leftText}
            onChange={(e) => onLeftTextChange?.(e.target.value)}
            className="flex-1 p-3 rounded-xl border border-[#DDD6CA] dark:border-[#323238] bg-[#FAF8F5] dark:bg-[#121214] font-mono text-sm md:text-xs text-[#18181B] dark:text-[#FAFAFA] placeholder:text-xs focus:outline-none focus:ring-2 focus:ring-[#C81E3D] resize-none leading-relaxed min-h-[170px] md:min-h-0"
            placeholder="Paste or type left JSON string here..."
            id="diff-left-textarea"
            spellCheck={false}
          />
        </div>

        {/* Right Side JSON Input */}
        <div className={`flex-col h-full min-h-0 ${mobilePane === 'left' ? 'hidden md:flex' : 'flex'}`}>
          <div className="flex items-center justify-between mb-1.5 gap-2">
            <span className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] flex items-center gap-1.5 truncate">
              <GitCompare className="w-3.5 h-3.5 text-[#C81E3D] dark:text-[#FB7185] shrink-0" />
              Target JSON (Right)
            </span>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={handleFormatRight}
                className="px-2 py-1 sm:py-0.5 rounded bg-[#FFFFFF] hover:bg-[#F3EFE8] dark:bg-[#27272A] dark:hover:bg-[#323238] border border-[#DDD6CA] dark:border-[#3F3F46] text-[11px] font-medium text-[#18181B] dark:text-[#FAFAFA] transition-colors flex items-center gap-1 cursor-pointer"
                title="Format Right JSON"
                id="diff-format-right-btn"
              >
                <Zap className="w-3 h-3 text-[#C81E3D] dark:text-[#FB7185]" />
                Format
              </button>
              <button
                onClick={() => setRightText('')}
                className="px-2 py-1 sm:py-0.5 rounded bg-[#FFFFFF] hover:bg-[#F3EFE8] dark:bg-[#27272A] dark:hover:bg-[#323238] border border-[#DDD6CA] dark:border-[#3F3F46] text-[11px] font-medium text-[#18181B] dark:text-[#FAFAFA] transition-colors flex items-center gap-1 cursor-pointer"
                title="Clear Right JSON"
                id="diff-clear-right-btn"
              >
                <Trash2 className="w-3 h-3 text-[#71717A] dark:text-[#A1A1AA]" />
                Clear
              </button>
            </div>
          </div>

          <textarea
            value={rightText}
            onChange={(e) => setRightText(e.target.value)}
            className="flex-1 p-3 rounded-xl border border-[#DDD6CA] dark:border-[#323238] bg-[#FAF8F5] dark:bg-[#121214] font-mono text-sm md:text-xs text-[#18181B] dark:text-[#FAFAFA] placeholder:text-xs focus:outline-none focus:ring-2 focus:ring-[#C81E3D] resize-none leading-relaxed min-h-[170px] md:min-h-0"
            placeholder="Paste or type a second JSON string here to compare against current editor content..."
            id="diff-right-textarea"
            spellCheck={false}
          />
        </div>
      </div>

      {/* Filter & Search Bar for Diff Results */}
      <div className="border-t border-[#E4DFD5] dark:border-[#323238] p-2.5 sm:p-3 bg-[#F3EFE8] dark:bg-[#222226] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-[#FFFFFF] dark:bg-[#27272A] border border-[#DDD6CA] dark:border-[#3F3F46] p-0.5 rounded-lg text-xs font-medium overflow-x-auto">
          {(['all', 'added', 'removed', 'modified'] as DiffFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2.5 py-1 rounded-md capitalize text-xs transition-colors cursor-pointer ${
                filter === f
                  ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white shadow-xs font-semibold'
                  : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]'
              }`}
              id={`diff-filter-${f}`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Search input for diff paths */}
        <div className="relative flex-1 min-w-[140px] sm:max-w-xs">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#71717A] dark:text-[#A1A1AA]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search paths or values..."
            className="w-full pl-8 pr-3 py-1.5 sm:py-1 rounded-lg border border-[#DDD6CA] dark:border-[#3F3F46] bg-[#FFFFFF] dark:bg-[#18181B] text-base md:text-xs text-[#18181B] dark:text-[#FAFAFA] placeholder:text-xs focus:outline-none focus:ring-1 focus:ring-[#C81E3D]"
            id="diff-search-input"
          />
        </div>
      </div>

      {/* Differences Breakdown List */}
      <div className="border-t border-[#E4DFD5] dark:border-[#323238] p-2.5 sm:p-3 md:max-h-52 md:overflow-auto bg-[#FAF8F5] dark:bg-[#121214]">
        {diffResult.error ? (
          <div className="flex flex-col gap-2 text-xs text-[#9F1239] dark:text-[#FECDD3] p-2.5 rounded-lg bg-[#FFF1F2] dark:bg-[#3B0D18] border border-[#FECDD3] dark:border-[#881337]">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-[#C81E3D] dark:text-[#FB7185] shrink-0 mt-0.5" />
              <span className="break-words">{diffResult.error}</span>
            </div>
            {diffResult.snippet && (
              <div className="rounded-lg bg-[#FFFFFF] dark:bg-[#18181B] border border-[#FECDD3] dark:border-[#881337] px-2.5 py-1.5 font-mono text-[11px] overflow-x-auto">
                {(() => {
                  const { lineNumber, lineText, pointerOffset, offendingChar } = diffResult.snippet;
                  const lineNumStr = String(lineNumber);
                  const gutterPad = ' '.repeat(lineNumStr.length);
                  const before = lineText.slice(0, pointerOffset);
                  const target = pointerOffset < lineText.length ? lineText[pointerOffset] : '';
                  const after = pointerOffset < lineText.length ? lineText.slice(pointerOffset + 1) : '';
                  const caretPad = ' '.repeat(pointerOffset);

                  return (
                    <pre className="m-0 whitespace-pre font-mono text-[11px] leading-[1.45]">
                      <span className="text-[#71717A] select-none">{lineNumStr} | </span>
                      <span className="text-[#18181B] dark:text-[#FAFAFA]">{before}</span>
                      {target ? (
                        <span className="bg-[#C81E3D] dark:bg-[#E11D48] text-white font-bold rounded-xs">{target}</span>
                      ) : (
                        <span className="bg-[#C81E3D] dark:bg-[#E11D48] text-white font-bold px-1 rounded-xs text-[10px]">EOF</span>
                      )}
                      <span className="text-[#18181B] dark:text-[#FAFAFA]">{after}</span>
                      {'\n'}
                      <span className="text-[#71717A] select-none">{gutterPad} | </span>
                      <span className="text-[#C81E3D] dark:text-[#FB7185] font-bold">
                        {caretPad}^ {offendingChar === 'EOF' ? 'unexpected end of input' : `unexpected '${offendingChar}'`}
                      </span>
                    </pre>
                  );
                })()}
              </div>
            )}
          </div>
        ) : filteredDifferences.length === 0 ? (
          <div className="p-3 text-center text-xs text-[#52525B] dark:text-[#A1A1AA]">
            {diffResult.differences?.length === 0 ? (
              <span className="flex items-center justify-center gap-1.5 text-[#15803D] dark:text-[#34D399] font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Both JSON documents are completely identical.
              </span>
            ) : (
              <span>No differences match your current search/filter.</span>
            )}
          </div>
        ) : (
          <div className="space-y-1.5">
            {filteredDifferences.map((diff, i) => (
              <div
                key={i}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-2 rounded-lg bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] font-mono text-xs gap-1.5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 border ${
                      diff.status === 'added'
                        ? 'bg-[#ECFDF5] text-[#15803D] dark:bg-[#064E3B]/60 dark:text-[#34D399] border-[#A7F3D0] dark:border-[#065F46]'
                        : diff.status === 'removed'
                        ? 'bg-[#FFF1F2] text-[#C81E3D] dark:bg-[#3B0D18] dark:text-[#FB7185] border-[#FECDD3] dark:border-[#881337]'
                        : 'bg-[#FFFBEB] text-[#B45309] dark:bg-[#451A03]/60 dark:text-[#FBBF24] border-[#FDE68A] dark:border-[#92400E]'
                    }`}
                  >
                    {diff.status}
                  </span>
                  <span className="font-semibold text-[#18181B] dark:text-[#FAFAFA] break-all">
                    {diff.path}
                  </span>
                </div>

                <div className="text-[11px] text-[#52525B] dark:text-[#A1A1AA] flex items-center gap-2 flex-wrap pl-6 sm:pl-0">
                  {diff.leftVal !== undefined && (
                    <span className="line-through text-[#C81E3D] dark:text-[#FB7185] bg-[#FFF1F2] dark:bg-[#3B0D18] px-1.5 py-0.5 rounded break-all">
                      {JSON.stringify(diff.leftVal)}
                    </span>
                  )}
                  {diff.status === 'modified' && <span>→</span>}
                  {diff.rightVal !== undefined && (
                    <span className="text-[#15803D] dark:text-[#34D399] font-semibold bg-[#ECFDF5] dark:bg-[#064E3B]/50 px-1.5 py-0.5 rounded break-all">
                      {JSON.stringify(diff.rightVal)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
