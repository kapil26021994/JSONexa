import React, { useState, useMemo } from 'react';
import { TreeNodeData } from '../types/json';
import { buildTreeNodes } from '../utils/jsonParser';
import { 
  ChevronRight, 
  ChevronDown, 
  Copy, 
  Check, 
  Search, 
  Maximize2, 
  Minimize2, 
  Layers, 
  Hash, 
  Tag, 
  ToggleLeft, 
  FileText,
  Network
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
    // Skip if filter active and doesn't match
    if (filterQuery) return null;
  }

  // Type badge styling
  const renderTypeBadge = () => {
    switch (node.type) {
      case 'string':
        return <span className="text-emerald-600 dark:text-emerald-400 font-mono font-medium">"{String(node.value)}"</span>;
      case 'number':
        return <span className="text-amber-600 dark:text-amber-400 font-mono font-semibold">{String(node.value)}</span>;
      case 'boolean':
        return <span className="text-purple-600 dark:text-purple-400 font-mono font-bold">{String(node.value)}</span>;
      case 'null':
        return <span className="text-neutral-400 dark:text-neutral-500 font-mono italic">null</span>;
      case 'array':
        return (
          <span className="text-blue-600 dark:text-blue-400 font-mono text-xs bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-900/60">
            Array[{node.itemCount}]
          </span>
        );
      case 'object':
        return (
          <span className="text-indigo-600 dark:text-indigo-400 font-mono text-xs bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded border border-indigo-200 dark:border-indigo-900/60">
            Object&#123;{node.itemCount}&#125;
          </span>
        );
    }
  };

  return (
    <div className="select-text font-mono text-xs my-0.5">
      <div
        style={{ paddingLeft: isMobile ? `${depth * 10}px` : `${depth * 16}px` }}
        className="group flex items-center justify-between py-1 px-1.5 sm:px-2 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition-colors gap-2"
      >
        <div className="flex items-center gap-1.5 overflow-hidden text-ellipsis whitespace-nowrap min-w-0">
          {/* Expand/Collapse Toggle */}
          {isExpandable ? (
            <button
              onClick={() => toggleExpand(node.path)}
              className="p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded focus:outline-none shrink-0 cursor-pointer"
            >
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300" />
              )}
            </button>
          ) : (
            <span className="w-3.5 h-3.5 inline-block shrink-0" />
          )}

          {/* Key Name */}
          <span className="font-semibold text-neutral-800 dark:text-neutral-200 shrink-0">
            {node.key !== 'root' && (
              <span className="text-indigo-700 dark:text-indigo-300 font-medium">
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
        <div className="opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-center gap-1 shrink-0 bg-white/90 dark:bg-neutral-900/90 px-1 py-0.5 rounded border border-neutral-200 dark:border-neutral-700">
          <button
            onClick={(e) => onCopyPath(node.path, e)}
            title="Copy JSON Path (e.g. $.users[0].name)"
            className="px-1.5 py-0.5 text-[10px] bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded font-sans font-medium transition-colors cursor-pointer"
          >
            {copiedPath === node.path ? 'Copied!' : 'Path'}
          </button>
          <button
            onClick={(e) => onCopyValue(node.value, e)}
            title="Copy Value"
            className="p-1 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 rounded transition-colors cursor-pointer"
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
              onCopyValue={onCopyValue}
            />
          ))}
        </div>
      )}
    </div>
  );
});

export const JsonTreeView: React.FC<JsonTreeViewProps> = ({ data, rawText }) => {
  const [filterQuery, setFilterQuery] = useState('');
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

  // Track expanded paths
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    initial.add('$'); // Root expanded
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

  const handleCopyValue = (val: unknown, e: React.MouseEvent) => {
    e.stopPropagation();
    const str = typeof val === 'object' ? JSON.stringify(val, null, 2) : String(val);
    navigator.clipboard.writeText(str);
  };

  if (!rootNode) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-neutral-400">
        <Network className="w-10 h-10 stroke-1 mb-2 text-neutral-300 dark:text-neutral-700" />
        <p className="text-sm font-medium">Enter or paste JSON in the editor to view the interactive tree structure.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 transition-colors">
      {/* Control Header */}
      <div className="p-2.5 sm:p-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 flex flex-wrap items-center justify-between gap-2 text-xs">
        {/* Search Bar */}
        <div className="relative flex-1 min-w-[140px] sm:min-w-[200px]">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter keys or values..."
            className="w-full bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-700 rounded-lg pl-8 pr-3 py-1.5 sm:py-1 text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[34px] sm:min-h-0"
            id="tree-filter-input"
          />
        </div>

        {/* Expand Level Controls */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={expandAll}
            className="px-2.5 py-1.5 sm:py-1 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded text-[11px] font-semibold transition-colors cursor-pointer min-h-[32px] sm:min-h-0"
            id="tree-expand-all-btn"
          >
            Expand All
          </button>
          <button
            onClick={collapseAll}
            className="px-2.5 py-1.5 sm:py-1 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded text-[11px] font-semibold transition-colors cursor-pointer min-h-[32px] sm:min-h-0"
            id="tree-collapse-all-btn"
          >
            Collapse All
          </button>
          <div className="flex items-center bg-neutral-200 dark:bg-neutral-800 p-0.5 rounded text-[11px]">
            <button
              onClick={() => expandToLevel(1)}
              className="px-2 py-1 sm:px-1.5 sm:py-0.5 hover:bg-white dark:hover:bg-neutral-700 rounded text-neutral-600 dark:text-neutral-300 font-mono cursor-pointer"
              title="Expand Level 1"
            >
              L1
            </button>
            <button
              onClick={() => expandToLevel(2)}
              className="px-2 py-1 sm:px-1.5 sm:py-0.5 hover:bg-white dark:hover:bg-neutral-700 rounded text-neutral-600 dark:text-neutral-300 font-mono cursor-pointer"
              title="Expand Level 2"
            >
              L2
            </button>
            <button
              onClick={() => expandToLevel(3)}
              className="px-2 py-1 sm:px-1.5 sm:py-0.5 hover:bg-white dark:hover:bg-neutral-700 rounded text-neutral-600 dark:text-neutral-300 font-mono cursor-pointer"
              title="Expand Level 3"
            >
              L3
            </button>
          </div>
        </div>
      </div>

      {/* Tree View Tree Body */}
      <div className="flex-1 overflow-auto p-2.5 sm:p-4">
        <TreeNodeItem
          node={rootNode}
          depth={0}
          expandedPaths={expandedPaths}
          toggleExpand={toggleExpand}
          filterQuery={filterQuery}
          copiedPath={copiedPath}
          isMobile={isMobile}
          onCopyPath={handleCopyPath}
          onCopyValue={handleCopyValue}
        />
      </div>
    </div>
  );
};
