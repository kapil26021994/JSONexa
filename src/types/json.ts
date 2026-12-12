export type ThemeMode = 'dark' | 'light' | 'system';

export type IndentOption = '2' | '4' | 'tab';

export type ActiveTab = 'editor' | 'tree' | 'diff' | 'health';

export type HealthCategory = 'structure' | 'consistency' | 'quality' | 'security' | 'complexity';
export type HealthSeverity = 'critical' | 'warning' | 'info';

export interface HealthIssue {
  id: string;
  category: HealthCategory;
  severity: HealthSeverity;
  title: string;
  path: string;
  found?: string;
  recommendation: string;
  details?: string;
}

export interface CategoryScore {
  score: number;
  status: 'good' | 'warning' | 'critical';
  issuesCount: number;
}

export interface HealthReport {
  overallScore: number;
  categories: Record<HealthCategory, CategoryScore>;
  issues: HealthIssue[];
  timestamp: string;
  scannedNodesCount: number;
}

export interface ErrorSnippet {
  lineNumber: number;
  lineText: string;
  pointerOffset: number;
  offendingChar: string;
  clippedStart?: boolean;
  clippedEnd?: boolean;
}

export interface ValidationResult {
  isValid: boolean;
  error: string | null;
  line?: number;
  column?: number;
  position?: number;
  snippet?: ErrorSnippet;
  repairedText?: string;
  canBeRepaired?: boolean;
}

export interface JsonStats {
  byteSize: number;
  formattedSize: number;
  minifiedSize: number;
  nodeCount: number;
  depth: number;
  objectCount: number;
  arrayCount: number;
  stringCount: number;
  numberCount: number;
  booleanCount: number;
  nullCount: number;
}

export interface TreeNodeData {
  id: string;
  key: string;
  value: unknown;
  type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
  path: string;
  children?: TreeNodeData[];
  itemCount?: number;
}

export interface SampleJson {
  id: string;
  title: string;
  category: string;
  description: string;
  content: string;
}
