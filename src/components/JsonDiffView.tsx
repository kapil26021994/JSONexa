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
import { formatJson } from '../utils/jsonParser';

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
      // Create a slightly modified version for demo diff comparison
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
      return { error: 'Left JSON contains syntax errors.' };
    }

    try {
      rightObj = JSON.parse(rightText);
    } catch {
      return { error: 'Target (Right) JSON contains syntax errors.' };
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
    <div className="flex flex-col h-full bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 transition-colors">
      {/* Diff Header Controls */}
      <div className="p-2.5 sm:p-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 font-semibold">
          <GitCompare className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>JSON Diff & Visual Comparison</span>
        </div>

        {/* Quick Action Badges */}
        {diffResult.differences && (
          <div className="flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] flex-wrap">
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-800">
              +{counts.added} Added
            </span>
            <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 font-bold border border-rose-200 dark:border-rose-800">
              -{counts.removed} Removed
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 font-bold border border-amber-200 dark:border-amber-800">
              ~{counts.modified} Modified
            </span>
          </div>
        )}
      </div>

      {/* Mobile Switcher (Screens < md) */}
      <div className="flex md:hidden px-3 pt-2">
        <div className="flex items-center gap-1 bg-neutral-200/80 dark:bg-neutral-800 p-0.5 rounded-lg text-xs w-full">
          <button
            onClick={() => setMobilePane('left')}
            className={`flex-1 py-1 px-2 rounded-md font-medium text-center transition-all cursor-pointer ${
              mobilePane === 'left'
                ? 'bg-white dark:bg-neutral-900 text-indigo-600 dark:text-indigo-400 font-bold shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Source (Left)
          </button>
          <button
            onClick={() => setMobilePane('right')}
            className={`flex-1 py-1 px-2 rounded-md font-medium text-center transition-all cursor-pointer ${
              mobilePane === 'right'
                ? 'bg-white dark:bg-neutral-900 text-indigo-600 dark:text-indigo-400 font-bold shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Target (Right)
          </button>
          <button
            onClick={() => setMobilePane('both')}
            className={`flex-1 py-1 px-2 rounded-md font-medium text-center transition-all cursor-pointer ${
              mobilePane === 'both'
                ? 'bg-white dark:bg-neutral-900 text-indigo-600 dark:text-indigo-400 font-bold shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Split View
          </button>
        </div>
      </div>

      {/* Side-by-side Editors Pane */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3 p-2.5 sm:p-3 overflow-hidden min-h-0">
        {/* Left Side JSON */}
        <div className={`flex-col h-full min-h-0 ${mobilePane === 'right' ? 'hidden md:flex' : 'flex'}`}>
          <div className="flex items-center justify-between mb-1.5 gap-2">
            <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5 truncate">
              <FileCode className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
              Source JSON (Left)
            </span>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={handleFormatLeft}
                className="px-2 py-1 sm:py-0.5 rounded bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-[11px] font-medium text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1 cursor-pointer"
                title="Format Left JSON"
                id="diff-format-left-btn"
              >
                <Zap className="w-3 h-3" />
                Format
              </button>
              <button
                onClick={() => onLeftTextChange?.('')}
                className="px-2 py-1 sm:py-0.5 rounded bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-[11px] font-medium text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1 cursor-pointer"
                title="Clear Left JSON"
                id="diff-clear-left-btn"
              >
                <Trash2 className="w-3 h-3" />
                Clear
              </button>
            </div>
          </div>

          <textarea
            value={leftText}
            onChange={(e) => onLeftTextChange?.(e.target.value)}
            className="flex-1 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-mono text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none leading-relaxed min-h-[140px]"
            placeholder="Paste or type left JSON string here..."
            id="diff-left-textarea"
            spellCheck={false}
          />
        </div>

        {/* Right Side JSON Input */}
        <div className={`flex-col h-full min-h-0 ${mobilePane === 'left' ? 'hidden md:flex' : 'flex'}`}>
          <div className="flex items-center justify-between mb-1.5 gap-2">
            <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5 truncate">
              <GitCompare className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              Target JSON (Right)
            </span>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={handleFormatRight}
                className="px-2 py-1 sm:py-0.5 rounded bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-[11px] font-medium text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1 cursor-pointer"
                title="Format Right JSON"
                id="diff-format-right-btn"
              >
                <Zap className="w-3 h-3" />
                Format
              </button>
              <button
                onClick={() => setRightText('')}
                className="px-2 py-1 sm:py-0.5 rounded bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-[11px] font-medium text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1 cursor-pointer"
                title="Clear Right JSON"
                id="diff-clear-right-btn"
              >
                <Trash2 className="w-3 h-3" />
                Clear
              </button>
            </div>
          </div>

          <textarea
            value={rightText}
            onChange={(e) => setRightText(e.target.value)}
            className="flex-1 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-mono text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none leading-relaxed min-h-[140px]"
            placeholder="Paste or type a second JSON string here to compare against current editor content..."
            id="diff-right-textarea"
            spellCheck={false}
          />
        </div>
      </div>

      {/* Filter & Search Bar for Diff Results */}
      <div className="border-t border-neutral-200 dark:border-neutral-800 p-2.5 sm:p-3 bg-neutral-50 dark:bg-neutral-900/60 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-neutral-200/60 dark:bg-neutral-800 p-0.5 rounded-lg text-xs font-medium overflow-x-auto">
          {(['all', 'added', 'removed', 'modified'] as DiffFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2.5 py-1 rounded-md capitalize text-xs transition-colors cursor-pointer ${
                filter === f
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
              id={`diff-filter-${f}`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Search input for diff paths */}
        <div className="relative flex-1 min-w-[140px] sm:max-w-xs">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search paths or values..."
            className="w-full pl-8 pr-3 py-1.5 sm:py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            id="diff-search-input"
          />
        </div>
      </div>

      {/* Differences Breakdown List */}
      <div className="border-t border-neutral-200 dark:border-neutral-800 p-2.5 sm:p-3 max-h-56 sm:max-h-52 overflow-auto bg-neutral-50/50 dark:bg-neutral-900/30">
        {diffResult.error ? (
          <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 p-2 rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{diffResult.error}</span>
          </div>
        ) : filteredDifferences.length === 0 ? (
          <div className="p-3 text-center text-xs text-neutral-500 dark:text-neutral-400">
            {diffResult.differences?.length === 0 ? (
              <span className="flex items-center justify-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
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
                className="flex flex-col sm:flex-row sm:items-center justify-between p-2 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 font-mono text-xs gap-1.5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 ${
                      diff.status === 'added'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                        : diff.status === 'removed'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                    }`}
                  >
                    {diff.status}
                  </span>
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200 break-all">
                    {diff.path}
                  </span>
                </div>

                <div className="text-[11px] text-neutral-500 dark:text-neutral-400 flex items-center gap-2 flex-wrap pl-6 sm:pl-0">
                  {diff.leftVal !== undefined && (
                    <span className="line-through text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-1.5 py-0.5 rounded break-all">
                      {JSON.stringify(diff.leftVal)}
                    </span>
                  )}
                  {diff.status === 'modified' && <span>→</span>}
                  {diff.rightVal !== undefined && (
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded break-all">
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

