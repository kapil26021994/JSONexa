import React, { useState, useMemo } from 'react';
import { TreeNodeData } from '../types/json';
import { buildTreeNodes } from '../utils/jsonParser';
import { evaluateJsonPath, generateJsonPathSuggestions } from '../utils/jsonPath';
import { JsonPathResults } from './JsonPathResults';
import {
  ChevronRight,
  ChevronDown,
  Copy,
  Search,
  Network,
  X
} from 'lucide-react';

interface JsonTreeViewProps {
  data: unknown;
  rawText: string;
  onCopyPath?: (path: string) => void;
}

interface TreeNodeItemProps {
  node: TreeNodeData;
  depth: number;
  expandedPaths: Set<string>;
  toggleExpand: (path: string) => void;
  filterQuery: string;
  copiedPath: string | null;
  isMobile?: boolean;
  onCopyPath: (path: string, e: React.MouseEvent) => void;
  onQueryNode: (node: TreeNodeData, e: React.MouseEvent) => void;
  onCopyValue: (val: unknown, e: React.MouseEvent) => void;
}

const TreeNodeItem: React.FC<TreeNodeItemProps> = React.memo(({
  node,
  depth,
  expandedPaths,
  toggleExpand,
  filterQuery,
  copiedPath,
  isMobile = false,
  onCopyPath,
  onQueryNode,
  onCopyValue
}) => {
  const isExpandable = node.type === 'object' || node.type === 'array';
  const isExpanded = expandedPaths.has(node.path);

  // Filter logic
  const matchesFilter = useMemo(() => {
    if (!filterQuery) return true;
    const q = filterQuery.toLowerCase();
    const keyMatch = node.key.toLowerCase().includes(q);
    const valMatch = typeof node.value === 'string' || typeof node.value === 'number'
      ? String(node.value).toLowerCase().includes(q)
      : false;
    const pathMatch = node.path.toLowerCase().includes(q);
    return keyMatch || valMatch || pathMatch;
  }, [node, filterQuery]);

  if (!matchesFilter && (!node.children || !node.children.some(c => c.key.toLowerCase().includes(filterQuery.toLowerCase())))) {
    if (filterQuery) return null;
  }

  // Type badge styling with crisp high-chroma colors
  const renderTypeBadge = () => {
    switch (node.type) {
      case 'string':
        return <span className="text-[#15803D] dark:text-[#34D399] font-mono font-medium">"{String(node.value)}"</span>;
      case 'number':
        return <span className="text-[#B45309] dark:text-[#FBBF24] font-mono font-semibold tabular-nums">{String(node.value)}</span>;
      case 'boolean':
        return <span className="text-[#18181B] dark:text-[#FAFAFA] font-mono font-bold">{String(node.value)}</span>;
      case 'null':
        return <span className="text-[#71717A] dark:text-[#A1A1AA] font-mono italic">null</span>;
      case 'array':
        return (
          <span className="text-[#52525B] dark:text-[#D4D4D8] font-mono text-xs bg-[#F3EFE8] dark:bg-[#27272A] px-1.5 py-0.5 rounded border border-[#DDD6CA] dark:border-[#3F3F46] tabular-nums">
            Array[{node.itemCount}]
          </span>
        );
      case 'object':
        return (
          <span className="text-[#C81E3D] dark:text-[#FB7185] font-mono text-xs bg-[#FFF1F2] dark:bg-[#3B0D18] px-1.5 py-0.5 rounded border border-[#FECDD3] dark:border-[#881337] tabular-nums">
            Object&#123;{node.itemCount}&#125;
          </span>
        );
    }
  };

  return (
    <div className="select-text font-mono text-xs my-0.5">
      <div
        style={{ paddingLeft: isMobile ? `${depth * 10}px` : `${depth * 16}px` }}
        className="group flex flex-wrap sm:flex-nowrap items-center justify-between py-1 px-1.5 sm:px-2 rounded-md hover:bg-[#FAF8F5] dark:hover:bg-[#222226] transition-colors gap-1.5 sm:gap-2"
      >
        <div className="flex items-center gap-1.5 overflow-hidden text-ellipsis whitespace-nowrap min-w-0">
          {/* Expand/Collapse Toggle */}
          {isExpandable ? (
            <button
              onClick={() => toggleExpand(node.path)}
              className="p-0.5 text-[#71717A] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA] rounded focus:outline-none shrink-0 cursor-pointer"
            >
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#52525B] dark:text-[#A1A1AA]" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#52525B] dark:text-[#A1A1AA]" />
              )}
            </button>
          ) : (
            <span className="w-3.5 h-3.5 inline-block shrink-0" />
          )}

          {/* Key Name */}
          <span className="font-semibold text-[#18181B] dark:text-[#FAFAFA] shrink-0">
            {node.key !== 'root' && (
              <span className="text-[#C81E3D] dark:text-[#FB7185] font-medium">
                {node.key}:{' '}
              </span>
            )}
          </span>

          {/* Value / Type Badge */}
          <div className="truncate">
            {renderTypeBadge()}
          </div>
        </div>

        {/* Action Buttons on Touch / Hover */}
        <div className="opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-center gap-1 shrink-0 bg-[#FFFFFF]/95 dark:bg-[#18181B]/95 px-1 py-0.5 rounded border border-[#DDD6CA] dark:border-[#3F3F46]">
          <button
            onClick={(e) => onQueryNode(node, e)}
            title="Run JSONPath query from this node"
            className="px-1.5 py-0.5 text-[10px] bg-[#FFF1F2] dark:bg-[#3B0D18] hover:bg-[#FFE4E6] dark:hover:bg-[#4C0519] text-[#C81E3D] dark:text-[#FB7185] rounded font-sans font-semibold transition-colors cursor-pointer"
          >
            Query
          </button>
          <button
            onClick={(e) => onCopyPath(node.path, e)}
            title="Copy JSON Path (e.g. $.users[0].name)"
            className="px-1.5 py-0.5 text-[10px] bg-[#F3EFE8] dark:bg-[#27272A] hover:bg-[#E4DFD5] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] rounded font-sans font-medium transition-colors cursor-pointer"
          >
            {copiedPath === node.path ? 'Copied!' : 'Path'}
          </button>
          <button
            onClick={(e) => onCopyValue(node.value, e)}
            title="Copy Value"
            className="p-1 text-[#71717A] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA] rounded transition-colors cursor-pointer"
          >
            <Copy className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Children Nodes */}
      {isExpandable && isExpanded && node.children && (
        <div>
          {node.children.map((child) => (
            <TreeNodeItem
              key={child.id}
              node={child}
              depth={depth + 1}
              expandedPaths={expandedPaths}
              toggleExpand={toggleExpand}
              filterQuery={filterQuery}
              copiedPath={copiedPath}
              isMobile={isMobile}
              onCopyPath={onCopyPath}
              onQueryNode={onQueryNode}
              onCopyValue={onCopyValue}
            />
          ))}
        </div>
      )}
    </div>
  );
});

export const JsonTreeView: React.FC<JsonTreeViewProps> = ({ data, rawText }) => {
  const [queryMode, setQueryMode] = useState<'filter' | 'jsonpath'>('filter');
  const [filterQuery, setFilterQuery] = useState('');
  const [jsonPathQuery, setJsonPathQuery] = useState('');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 640);

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const rootNode = useMemo(() => {
    try {
      return buildTreeNodes(data);
    } catch {
      return null;
    }
  }, [data]);

  const jsonPathResult = useMemo(() => {
    if (!jsonPathQuery.trim() || !rootNode) {
      return { matches: [] };
    }
    return evaluateJsonPath(data, jsonPathQuery);
  }, [data, jsonPathQuery, rootNode]);

  const fallbackSuggestion = useMemo(() => {
    const q = jsonPathQuery.trim();
    if (!q || !rootNode || jsonPathResult.error || jsonPathResult.matches.length > 0) {
      return null;
    }
    if (/^[A-Za-z_$][A-Za-z0-9_$-]*$/.test(q)) {
      const recExpr = `$..${q}`;
      const recRes = evaluateJsonPath(data, recExpr);
      if (!recRes.error && recRes.matches.length > 0) {
        return { query: recExpr, count: recRes.matches.length };
      }
    }
    return null;
  }, [jsonPathQuery, rootNode, jsonPathResult, data]);

  const suggestions = useMemo(() => {
    if (!rootNode) return [];
    return generateJsonPathSuggestions(data);
  }, [data, rootNode]);

  // Track expanded paths
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    initial.add('$');
    return initial;
  });

  const toggleExpand = (path: string) => {
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  // Expand all paths
  const expandAll = () => {
    const all = new Set<string>();
    function collect(node: TreeNodeData) {
      all.add(node.path);
      if (node.children) {
        node.children.forEach(collect);
      }
    }
    if (rootNode) collect(rootNode);
    setExpandedPaths(all);
  };

  // Collapse all
  const collapseAll = () => {
    setExpandedPaths(new Set(['$']));
  };

  // Expand to level
  const expandToLevel = (level: number) => {
    const set = new Set<string>();
    function collect(node: TreeNodeData, currentDepth: number) {
      if (currentDepth <= level) {
        set.add(node.path);
        if (node.children) {
          node.children.forEach((c) => collect(c, currentDepth + 1));
        }
      }
    }
    if (rootNode) collect(rootNode, 1);
    setExpandedPaths(set);
  };

  const handleCopyPath = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(path);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 2000);
  };

  const handleQueryNode = (node: TreeNodeData, e: React.MouseEvent) => {
    e.stopPropagation();
    const targetQuery = node.type === 'array' ? `${node.path}[*]` : node.path;
    setQueryMode('jsonpath');
    setJsonPathQuery(targetQuery);
  };

  const handleCopyValue = (val: unknown, e: React.MouseEvent) => {
    e.stopPropagation();
    const str = typeof val === 'object' ? JSON.stringify(val, null, 2) : String(val);
    navigator.clipboard.writeText(str);
  };

  if (!rootNode) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 bg-[#FFFFFF] dark:bg-[#18181B] text-[#71717A] dark:text-[#A1A1AA]">
        <Network className="w-10 h-10 stroke-1 mb-2 text-[#D4CEC2] dark:text-[#3F3F46]" />
        <p className="text-sm font-medium">Enter or paste valid JSON in the editor to view and query the interactive tree structure.</p>
      </div>
    );
  }

  const activeInput = queryMode === 'filter' ? filterQuery : jsonPathQuery;

  return (
    <div className="flex flex-col h-full bg-[#FFFFFF] dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA] transition-colors">
      {/* Control Header */}
      <div className="p-2.5 sm:p-3 border-b border-[#E4DFD5] dark:border-[#323238] bg-[#F3EFE8] dark:bg-[#222226] flex flex-wrap items-center justify-between gap-2 text-xs">
        {/* Search Mode Switch + Query Input */}
        <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
          <div className="flex items-center bg-[#FFFFFF] dark:bg-[#18181B] border border-[#DDD6CA] dark:border-[#3F3F46] p-0.5 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setQueryMode('filter')}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                queryMode === 'filter'
                  ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white'
                  : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]'
              }`}
            >
              Filter
            </button>
            <button
              type="button"
              onClick={() => setQueryMode('jsonpath')}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold font-mono transition-colors cursor-pointer ${
                queryMode === 'jsonpath'
                  ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white'
                  : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]'
              }`}
              id="tree-jsonpath-mode-btn"
            >
              JSONPath
            </button>
          </div>

          <div className="relative flex-1 min-w-[140px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#71717A] dark:text-[#A1A1AA] pointer-events-none" />
            <input
              type="text"
              value={activeInput}
              onChange={(e) =>
                queryMode === 'filter'
                  ? setFilterQuery(e.target.value)
                  : setJsonPathQuery(e.target.value)
              }
              placeholder={
                queryMode === 'filter'
                  ? 'Filter keys or values...'
                  : 'Click any suggestion below or type JSONPath (e.g. $..id)'
              }
              className={`w-full bg-[#FFFFFF] dark:bg-[#18181B] border border-[#DDD6CA] dark:border-[#3F3F46] rounded-lg pl-8 pr-7 py-1.5 sm:py-1 text-base md:text-xs text-[#18181B] dark:text-[#FAFAFA] placeholder:text-xs focus:outline-none focus:ring-2 focus:ring-[#C81E3D] min-h-[34px] sm:min-h-0 ${
                queryMode === 'jsonpath' ? 'font-mono' : ''
              }`}
              id={queryMode === 'filter' ? 'tree-filter-input' : 'tree-jsonpath-input'}
              spellCheck={false}
            />
            {activeInput && (
              <button
                type="button"
                onClick={() =>
                  queryMode === 'filter' ? setFilterQuery('') : setJsonPathQuery('')
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA] cursor-pointer"
                title="Clear input"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Expand Level Controls */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={expandAll}
            className="px-2.5 py-1.5 sm:py-1 bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#FAF8F5] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] border border-[#DDD6CA] dark:border-[#3F3F46] rounded text-[11px] font-semibold transition-colors cursor-pointer min-h-[32px] sm:min-h-0"
            id="tree-expand-all-btn"
          >
            Expand All
          </button>
          <button
            onClick={collapseAll}
            className="px-2.5 py-1.5 sm:py-1 bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#FAF8F5] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] border border-[#DDD6CA] dark:border-[#3F3F46] rounded text-[11px] font-semibold transition-colors cursor-pointer min-h-[32px] sm:min-h-0"
            id="tree-collapse-all-btn"
          >
            Collapse All
          </button>
          <div className="flex items-center bg-[#FFFFFF] dark:bg-[#27272A] border border-[#DDD6CA] dark:border-[#3F3F46] p-0.5 rounded text-[11px]">
            <button
              onClick={() => expandToLevel(1)}
              className="px-2 py-1 sm:px-1.5 sm:py-0.5 hover:bg-[#F3EFE8] dark:hover:bg-[#323238] rounded text-[#52525B] dark:text-[#A1A1AA] hover:text-[#C81E3D] dark:hover:text-[#FB7185] font-mono cursor-pointer"
              title="Expand Level 1"
            >
              L1
            </button>
            <button
              onClick={() => expandToLevel(2)}
              className="px-2 py-1 sm:px-1.5 sm:py-0.5 hover:bg-[#F3EFE8] dark:hover:bg-[#323238] rounded text-[#52525B] dark:text-[#A1A1AA] hover:text-[#C81E3D] dark:hover:text-[#FB7185] font-mono cursor-pointer"
              title="Expand Level 2"
            >
              L2
            </button>
            <button
              onClick={() => expandToLevel(3)}
              className="px-2 py-1 sm:px-1.5 sm:py-0.5 hover:bg-[#F3EFE8] dark:hover:bg-[#323238] rounded text-[#52525B] dark:text-[#A1A1AA] hover:text-[#C81E3D] dark:hover:text-[#FB7185] font-mono cursor-pointer"
              title="Expand Level 3"
            >
              L3
            </button>
          </div>
        </div>
      </div>

      {/* Clickable Auto-Detected JSONPath Suggestions in Tree View */}
      {queryMode === 'jsonpath' && !jsonPathQuery.trim() && suggestions.length > 0 && (
        <div className="px-3 py-2 bg-[#FAF8F5] dark:bg-[#121214] border-b border-[#E4DFD5] dark:border-[#323238] flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-[#52525B] dark:text-[#A1A1AA] font-semibold mr-1">
            Try on your JSON:
          </span>
          {suggestions.slice(0, 5).map((item) => (
            <button
              key={item.expression}
              type="button"
              onClick={() => setJsonPathQuery(item.expression)}
              className="px-2 py-0.5 rounded-md bg-[#FFFFFF] dark:bg-[#18181B] hover:bg-[#FFF1F2] dark:hover:bg-[#3B0D18] border border-[#DDD6CA] dark:border-[#3F3F46] hover:border-[#FECDD3] dark:hover:border-[#881337] font-mono text-[#C81E3D] dark:text-[#FB7185] transition-colors cursor-pointer"
              title={`${item.label} (${item.matchCount} matches)`}
            >
              {item.expression}
            </button>
          ))}
        </div>
      )}

      {queryMode === 'jsonpath' && jsonPathQuery.trim() && (
        <JsonPathResults
          query={jsonPathQuery}
          result={jsonPathResult}
          isJsonValid={true}
          hasInput={Boolean(rawText.trim())}
          fallbackQuery={fallbackSuggestion?.query}
          fallbackCount={fallbackSuggestion?.count}
          onSelectQuery={(q) => setJsonPathQuery(q)}
          onClose={() => setJsonPathQuery('')}
          className="max-h-56 shrink-0 border-b border-[#E4DFD5] dark:border-[#323238]"
        />
      )}

      {/* Tree View Tree Body */}
      <div className="flex-1 overflow-auto p-2.5 sm:p-4">
        <TreeNodeItem
          node={rootNode}
          depth={0}
          expandedPaths={expandedPaths}
          toggleExpand={toggleExpand}
          filterQuery={queryMode === 'filter' ? filterQuery : ''}
          copiedPath={copiedPath}
          isMobile={isMobile}
          onCopyPath={handleCopyPath}
          onQueryNode={handleQueryNode}
          onCopyValue={handleCopyValue}
        />
      </div>
    </div>
  );
};
