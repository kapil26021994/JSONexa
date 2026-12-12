export interface JsonPathMatch {
  path: string;
  value: unknown;
}

export interface JsonPathResult {
  matches: JsonPathMatch[];
  normalizedQuery?: string;
  error?: string;
}

export interface JsonPathSuggestion {
  label: string;
  expression: string;
  matchCount: number;
}

export const SAMPLE_JSON_DATA = JSON.stringify(
  {
    store: {
      name: 'JSONexa Books',
      books: [
        { title: 'Clean Code', author: 'Robert Martin', price: 32, inStock: true },
        { title: 'Refactoring', author: 'Martin Fowler', price: 45, inStock: false },
        { title: 'Pragmatic Programmer', author: 'David Thomas', price: 28, inStock: true },
        { title: 'Designing Data-Intensive Apps', author: 'Martin Kleppmann', price: 39, inStock: true },
      ],
    },
  },
  null,
  2
);

type PathNode = {
  path: string;
  value: unknown;
};

const isPlainObject = (val: unknown): val is Record<string, unknown> =>
  typeof val === 'object' && val !== null && !Array.isArray(val);

const formatPropertyPath = (parentPath: string, key: string): string => {
  if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key)) {
    return `${parentPath}.${key}`;
  }
  const escaped = key.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  return `${parentPath}['${escaped}']`;
};

const formatIndexPath = (parentPath: string, index: number): string =>
  `${parentPath}[${index}]`;

/**
 * Normalize common shorthand queries (e.g. `store.books` -> `$.store.books`,
 * `..price` -> `$..price`, `[0]` -> `$[0]`).
 */
export function normalizeJsonPath(rawExpr: string): string {
  const expr = rawExpr.trim();
  if (!expr) return '';
  if (expr.startsWith('$')) return expr;
  if (expr.startsWith('..') || expr.startsWith('.')) return `$${expr}`;
  if (expr.startsWith('[')) return `$${expr}`;
  return `$.${expr}`;
}

/**
 * Find matching closing bracket/paren respecting quotes and nesting.
 */
function findClosingDelimiter(
  expr: string,
  openIndex: number,
  openChar: string,
  closeChar: string
): number {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = openIndex; i < expr.length; i++) {
    const ch = expr[i];
    const prev = i > 0 ? expr[i - 1] : '';

    if (ch === "'" && !inDouble && prev !== '\\') {
      inSingle = !inSingle;
      continue;
    }
    if (ch === '"' && !inSingle && prev !== '\\') {
      inDouble = !inDouble;
      continue;
    }
    if (inSingle || inDouble) continue;

    if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

type Step =
  | { type: 'childKey'; key: string }
  | { type: 'childWildcard' }
  | { type: 'recursiveKey'; key: string }
  | { type: 'recursiveWildcard' }
  | { type: 'recursiveBracket'; content: string }
  | { type: 'bracket'; content: string };

/**
 * Parse a JSONPath string (e.g. `$.store.book[*].author`) into sequential steps.
 */
function parseJsonPathSteps(rawExpr: string): { steps?: Step[]; normalized?: string; error?: string } {
  const expr = normalizeJsonPath(rawExpr);
  if (!expr) {
    return { error: 'Enter a JSONPath expression (e.g. $.items[*] or $..name).' };
  }
  if (!expr.startsWith('$')) {
    return { error: 'JSONPath expression must start with "$".' };
  }

  const steps: Step[] = [];
  let i = 1;

  while (i < expr.length) {
    // Recursive descent `..`
    if (expr[i] === '.' && expr[i + 1] === '.') {
      i += 2;
      if (i >= expr.length) {
        return { error: 'Unexpected end of expression after "..".' };
      }

      if (expr[i] === '*') {
        steps.push({ type: 'recursiveWildcard' });
        i += 1;
      } else if (expr[i] === '[') {
        const closeIdx = findClosingDelimiter(expr, i, '[', ']');
        if (closeIdx === -1) {
          return { error: 'Unclosed "[" in JSONPath expression.' };
        }
        const content = expr.slice(i + 1, closeIdx).trim();
        if (!content) return { error: 'Empty bracket expression "[]" is not valid.' };
        steps.push({ type: 'recursiveBracket', content });
        i = closeIdx + 1;
      } else {
        const start = i;
        while (i < expr.length && expr[i] !== '.' && expr[i] !== '[') {
          i++;
        }
        const key = expr.slice(start, i).trim();
        if (!key) {
          return { error: 'Expected property name after "..".' };
        }
        steps.push({ type: 'recursiveKey', key });
      }
      continue;
    }

    // Direct child `.`
    if (expr[i] === '.') {
      i += 1;
      if (i >= expr.length) {
        return { error: 'Unexpected trailing "." in JSONPath expression.' };
      }

      if (expr[i] === '*') {
        steps.push({ type: 'childWildcard' });
        i += 1;
      } else if (expr[i] === '[') {
        const closeIdx = findClosingDelimiter(expr, i, '[', ']');
        if (closeIdx === -1) {
          return { error: 'Unclosed "[" in JSONPath expression.' };
        }
        const content = expr.slice(i + 1, closeIdx).trim();
        if (!content) return { error: 'Empty bracket expression "[]" is not valid.' };
        steps.push({ type: 'bracket', content });
        i = closeIdx + 1;
      } else {
        const start = i;
        while (i < expr.length && expr[i] !== '.' && expr[i] !== '[') {
          i++;
        }
        const key = expr.slice(start, i).trim();
        if (!key) {
          return { error: 'Expected property name after ".".' };
        }
        steps.push({ type: 'childKey', key });
      }
      continue;
    }

    // Bracket `[...]`
    if (expr[i] === '[') {
      const closeIdx = findClosingDelimiter(expr, i, '[', ']');
      if (closeIdx === -1) {
        return { error: 'Unclosed "[" in JSONPath expression.' };
      }
      const content = expr.slice(i + 1, closeIdx).trim();
      if (!content) return { error: 'Empty bracket expression "[]" is not valid.' };
      steps.push({ type: 'bracket', content });
      i = closeIdx + 1;
      continue;
    }

    return { error: `Unexpected character "${expr[i]}" at position ${i + 1}.` };
  }

  return { steps, normalized: expr };
}

/**
 * Split comma-separated bracket items respecting quotes.
 */
function splitCommaItems(content: string): string[] {
  const items: string[] = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    const prev = i > 0 ? content[i - 1] : '';

    if (ch === "'" && !inDouble && prev !== '\\') {
      inSingle = !inSingle;
      current += ch;
      continue;
    }
    if (ch === '"' && !inSingle && prev !== '\\') {
      inDouble = !inDouble;
      current += ch;
      continue;
    }
    if (ch === ',' && !inSingle && !inDouble) {
      items.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim()) items.push(current.trim());
  return items;
}

function unquoteString(token: string): string | null {
  if (
    (token.startsWith("'") && token.endsWith("'") && token.length >= 2) ||
    (token.startsWith('"') && token.endsWith('"') && token.length >= 2)
  ) {
    return token
      .slice(1, -1)
      .replace(/\\'/g, "'")
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\');
  }
  return null;
}

// ============================================================================
// Safe Recursive-Descent Filter Expression Evaluator (No eval / Function)
// ============================================================================

type FilterToken =
  | { type: 'op'; value: string }
  | { type: 'paren'; value: '(' | ')' }
  | { type: 'path'; value: string }
  | { type: 'string'; value: string }
  | { type: 'number'; value: number }
  | { type: 'boolean'; value: boolean }
  | { type: 'null'; value: null }
  | { type: 'regex'; value: RegExp };

function tokenizeFilter(expr: string): FilterToken[] {
  const tokens: FilterToken[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i++;
      continue;
    }

    const three = expr.slice(i, i + 3);
    if (three === '===' || three === '!==') {
      tokens.push({ type: 'op', value: three });
      i += 3;
      continue;
    }

    const two = expr.slice(i, i + 2);
    if (['&&', '||', '==', '!=', '<=', '>=', '=~'].includes(two)) {
      tokens.push({ type: 'op', value: two });
      i += 2;
      continue;
    }

    if (ch === '<' || ch === '>' || ch === '!') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    if (ch === '/' && tokens.length > 0 && tokens[tokens.length - 1].type === 'op' && tokens[tokens.length - 1].value === '=~') {
      let j = i + 1;
      while (j < expr.length && (expr[j] !== '/' || expr[j - 1] === '\\')) {
        j++;
      }
      if (j < expr.length) {
        const pattern = expr.slice(i + 1, j);
        let flagsStart = j + 1;
        let flagsEnd = flagsStart;
        while (flagsEnd < expr.length && /[gimsuy]/.test(expr[flagsEnd])) {
          flagsEnd++;
        }
        const flags = expr.slice(flagsStart, flagsEnd);
        try {
          tokens.push({ type: 'regex', value: new RegExp(pattern, flags) });
          i = flagsEnd;
          continue;
        } catch {
          throw new Error(`Invalid regex pattern "/${pattern}/${flags}".`);
        }
      }
    }

    if (ch === "'" || ch === '"') {
      const quote = ch;
      let j = i + 1;
      let str = '';
      while (j < expr.length) {
        if (expr[j] === '\\' && j + 1 < expr.length) {
          str += expr[j + 1];
          j += 2;
          continue;
        }
        if (expr[j] === quote) {
          break;
        }
        str += expr[j];
        j++;
      }
      if (j >= expr.length) {
        throw new Error('Unterminated string literal in filter expression.');
      }
      tokens.push({ type: 'string', value: str });
      i = j + 1;
      continue;
    }

    if (ch === '@' || ch === '$') {
      let j = i + 1;
      while (j < expr.length) {
        if (expr[j] === '[') {
          const closeIdx = findClosingDelimiter(expr, j, '[', ']');
          if (closeIdx === -1) throw new Error('Unclosed "[" in filter path.');
          j = closeIdx + 1;
        } else if (/[A-Za-z0-9_$.-]/.test(expr[j])) {
          j++;
        } else {
          break;
        }
      }
      tokens.push({ type: 'path', value: expr.slice(i, j) });
      i = j;
      continue;
    }

    if (/[0-9]/.test(ch) || (ch === '-' && i + 1 < expr.length && /[0-9]/.test(expr[i + 1]))) {
      let j = i + 1;
      while (j < expr.length && /[0-9.]/.test(expr[j])) {
        j++;
      }
      const num = Number(expr.slice(i, j));
      if (Number.isNaN(num)) throw new Error('Invalid number in filter expression.');
      tokens.push({ type: 'number', value: num });
      i = j;
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < expr.length && /[A-Za-z0-9_]/.test(expr[j])) {
        j++;
      }
      const word = expr.slice(i, j);
      if (word === 'true') tokens.push({ type: 'boolean', value: true });
      else if (word === 'false') tokens.push({ type: 'boolean', value: false });
      else if (word === 'null') tokens.push({ type: 'null', value: null });
      else throw new Error(`Unexpected identifier "${word}" in filter expression.`);
      i = j;
      continue;
    }

    throw new Error(`Unexpected token "${ch}" in filter expression.`);
  }

  return tokens;
}

function resolveFilterPath(pathExpr: string, current: unknown, root: unknown): unknown {
  const base = pathExpr.startsWith('@') ? current : root;
  if (pathExpr === '@' || pathExpr === '$') return base;

  const normalized = '$' + pathExpr.slice(1);
  const checkLengthFallback = normalized.endsWith('.length');

  const parsed = parseJsonPathSteps(normalized);
  if (parsed.error || !parsed.steps) return undefined;

  let nodes: PathNode[] = [{ path: '$', value: base }];
  for (let idx = 0; idx < parsed.steps.length; idx++) {
    const step = parsed.steps[idx];
    const isLast = idx === parsed.steps.length - 1;
    if (isLast && checkLengthFallback && step.type === 'childKey' && step.key === 'length') {
      const nextVals: PathNode[] = [];
      for (const n of nodes) {
        if (isPlainObject(n.value) && 'length' in n.value) {
          nextVals.push({ path: `${n.path}.length`, value: n.value.length });
        } else if (Array.isArray(n.value) || typeof n.value === 'string') {
          nextVals.push({ path: `${n.path}.length`, value: n.value.length });
        }
      }
      nodes = nextVals;
      break;
    }
    nodes = applyStep(nodes, step, root);
  }

  return nodes.length > 0 ? nodes[0].value : undefined;
}

function evaluateFilterExpression(expr: string, current: unknown, root: unknown): boolean {
  const tokens = tokenizeFilter(expr);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseOr(): unknown {
    let left = parseAnd();
    while (peek()?.type === 'op' && peek()?.value === '||') {
      consume();
      const right = parseAnd();
      left = Boolean(left) || Boolean(right);
    }
    return left;
  }

  function parseAnd(): unknown {
    let left = parseComparison();
    while (peek()?.type === 'op' && peek()?.value === '&&') {
      consume();
      const right = parseComparison();
      left = Boolean(left) && Boolean(right);
    }
    return left;
  }

  function parseComparison(): unknown {
    const left = parseUnary();
    const next = peek();
    if (
      next?.type === 'op' &&
      ['==', '===', '!=', '!==', '<', '<=', '>', '>=', '=~'].includes(next.value)
    ) {
      const op = consume() as { type: 'op'; value: string };
      const right = parseUnary();

      switch (op.value) {
        case '==':
        case '===':
          return left === right;
        case '!=':
        case '!==':
          return left !== right;
        case '<':
          return typeof left === 'number' && typeof right === 'number'
            ? left < right
            : typeof left === 'string' && typeof right === 'string'
            ? left < right
            : false;
        case '<=':
          return typeof left === 'number' && typeof right === 'number'
            ? left <= right
            : typeof left === 'string' && typeof right === 'string'
            ? left <= right
            : false;
        case '>':
          return typeof left === 'number' && typeof right === 'number'
            ? left > right
            : typeof left === 'string' && typeof right === 'string'
            ? left > right
            : false;
        case '>=':
          return typeof left === 'number' && typeof right === 'number'
            ? left >= right
            : typeof left === 'string' && typeof right === 'string'
            ? left >= right
            : false;
        case '=~':
          if (right instanceof RegExp && typeof left === 'string') {
            return right.test(left);
          }
          return false;
      }
    }
    return left;
  }

  function parseUnary(): unknown {
    const next = peek();
    if (next?.type === 'op' && next.value === '!') {
      consume();
      return !Boolean(parseUnary());
    }
    return parsePrimary();
  }

  function parsePrimary(): unknown {
    const tok = peek();
    if (!tok) throw new Error('Unexpected end of filter expression.');

    if (tok.type === 'paren' && tok.value === '(') {
      consume();
      const val = parseOr();
      const close = consume();
      if (!close || close.type !== 'paren' || close.value !== ')') {
        throw new Error('Missing closing ")" in filter expression.');
      }
      return val;
    }

    consume();
    if (tok.type === 'path') {
      return resolveFilterPath(tok.value, current, root);
    }
    if (tok.type === 'string' || tok.type === 'number' || tok.type === 'boolean' || tok.type === 'null' || tok.type === 'regex') {
      return tok.value;
    }

    throw new Error('Invalid token in filter expression.');
  }

  const result = parseOr();
  if (pos < tokens.length) {
    throw new Error('Unexpected trailing tokens in filter expression.');
  }
  return Boolean(result);
}

// ============================================================================
// Step Application Engine
// ============================================================================

function collectDescendants(node: PathNode): PathNode[] {
  const collected: PathNode[] = [];

  function visit(current: PathNode, depth: number) {
    collected.push(current);
    if (depth > 100) return;

    if (Array.isArray(current.value)) {
      for (let i = 0; i < current.value.length; i++) {
        visit(
          {
            path: formatIndexPath(current.path, i),
            value: current.value[i],
          },
          depth + 1
        );
      }
    } else if (isPlainObject(current.value)) {
      const keys = Object.keys(current.value);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        visit(
          {
            path: formatPropertyPath(current.path, k),
            value: current.value[k],
          },
          depth + 1
        );
      }
    }
  }

  visit(node, 0);
  return collected;
}

function applyBracketToNode(node: PathNode, content: string, root: unknown): PathNode[] {
  const results: PathNode[] = [];
  const trimmed = content.trim();

  if (trimmed === '*') {
    if (Array.isArray(node.value)) {
      node.value.forEach((item, idx) => {
        results.push({ path: formatIndexPath(node.path, idx), value: item });
      });
    } else if (isPlainObject(node.value)) {
      Object.keys(node.value).forEach((k) => {
        results.push({
          path: formatPropertyPath(node.path, k),
          value: (node.value as Record<string, unknown>)[k],
        });
      });
    }
    return results;
  }

  if (trimmed.startsWith('?(') && trimmed.endsWith(')')) {
    const filterExpr = trimmed.slice(2, -1).trim();
    if (Array.isArray(node.value)) {
      node.value.forEach((item, idx) => {
        if (evaluateFilterExpression(filterExpr, item, root)) {
          results.push({ path: formatIndexPath(node.path, idx), value: item });
        }
      });
    } else if (isPlainObject(node.value)) {
      Object.keys(node.value).forEach((k) => {
        const val = (node.value as Record<string, unknown>)[k];
        if (evaluateFilterExpression(filterExpr, val, root)) {
          results.push({ path: formatPropertyPath(node.path, k), value: val });
        }
      });
    }
    return results;
  }

  if (trimmed.includes(':') && !trimmed.startsWith("'") && !trimmed.startsWith('"')) {
    if (!Array.isArray(node.value)) return results;
    const parts = trimmed.split(':').map((p) => p.trim());
    if (parts.length > 3) {
      throw new Error(`Invalid slice expression "[${trimmed}]".`);
    }

    const len = node.value.length;
    const step = parts[2] ? parseInt(parts[2], 10) : 1;
    if (Number.isNaN(step) || step === 0) {
      throw new Error(`Invalid slice step in "[${trimmed}]".`);
    }

    const parseBound = (raw: string | undefined, defaultVal: number): number => {
      if (!raw) return defaultVal;
      const n = parseInt(raw, 10);
      if (Number.isNaN(n)) throw new Error(`Invalid slice bound "${raw}".`);
      return n < 0 ? Math.max(0, len + n) : Math.min(len, n);
    };

    if (step > 0) {
      const start = parseBound(parts[0], 0);
      const end = parseBound(parts[1], len);
      for (let idx = start; idx < end; idx += step) {
        if (idx >= 0 && idx < len) {
          results.push({ path: formatIndexPath(node.path, idx), value: node.value[idx] });
        }
      }
    } else {
      const start = parts[0] ? parseBound(parts[0], len - 1) : len - 1;
      const end = parts[1] ? parseBound(parts[1], -1) : -1;
      for (let idx = Math.min(start, len - 1); idx > end; idx += step) {
        if (idx >= 0 && idx < len) {
          results.push({ path: formatIndexPath(node.path, idx), value: node.value[idx] });
        }
      }
    }
    return results;
  }

  const items = splitCommaItems(trimmed);
  for (const item of items) {
    const unquoted = unquoteString(item);
    if (unquoted !== null) {
      if (isPlainObject(node.value) && Object.prototype.hasOwnProperty.call(node.value, unquoted)) {
        results.push({
          path: formatPropertyPath(node.path, unquoted),
          value: node.value[unquoted],
        });
      }
    } else if (/^-?\d+$/.test(item)) {
      if (Array.isArray(node.value)) {
        const rawIdx = parseInt(item, 10);
        const idx = rawIdx < 0 ? node.value.length + rawIdx : rawIdx;
        if (idx >= 0 && idx < node.value.length) {
          results.push({
            path: formatIndexPath(node.path, idx),
            value: node.value[idx],
          });
        }
      }
    } else {
      throw new Error(`Unsupported bracket selector "[${item}]".`);
    }
  }

  return results;
}

function applyStep(nodes: PathNode[], step: Step, root: unknown): PathNode[] {
  const next: PathNode[] = [];

  for (const node of nodes) {
    switch (step.type) {
      case 'childKey': {
        if (isPlainObject(node.value) && Object.prototype.hasOwnProperty.call(node.value, step.key)) {
          next.push({
            path: formatPropertyPath(node.path, step.key),
            value: node.value[step.key],
          });
        }
        break;
      }

      case 'childWildcard': {
        if (Array.isArray(node.value)) {
          node.value.forEach((item, idx) => {
            next.push({ path: formatIndexPath(node.path, idx), value: item });
          });
        } else if (isPlainObject(node.value)) {
          Object.keys(node.value).forEach((k) => {
            next.push({
              path: formatPropertyPath(node.path, k),
              value: (node.value as Record<string, unknown>)[k],
            });
          });
        }
        break;
      }

      case 'bracket': {
        next.push(...applyBracketToNode(node, step.content, root));
        break;
      }

      case 'recursiveKey': {
        const descendants = collectDescendants(node);
        for (const d of descendants) {
          if (isPlainObject(d.value) && Object.prototype.hasOwnProperty.call(d.value, step.key)) {
            next.push({
              path: formatPropertyPath(d.path, step.key),
              value: d.value[step.key],
            });
          }
        }
        break;
      }

      case 'recursiveWildcard': {
        const descendants = collectDescendants(node);
        for (const d of descendants) {
          if (Array.isArray(d.value)) {
            d.value.forEach((item, idx) => {
              next.push({ path: formatIndexPath(d.path, idx), value: item });
            });
          } else if (isPlainObject(d.value)) {
            Object.keys(d.value).forEach((k) => {
              next.push({
                path: formatPropertyPath(d.path, k),
                value: (d.value as Record<string, unknown>)[k],
              });
            });
          }
        }
        break;
      }

      case 'recursiveBracket': {
        const descendants = collectDescendants(node);
        for (const d of descendants) {
          next.push(...applyBracketToNode(d, step.content, root));
        }
        break;
      }
    }
  }

  return next;
}

/**
 * Evaluate a JSONPath expression safely against parsed JSON data.
 */
export function evaluateJsonPath(data: unknown, expression: string): JsonPathResult {
  if (!expression.trim()) {
    return { matches: [] };
  }

  const parsed = parseJsonPathSteps(expression);
  if (parsed.error || !parsed.steps) {
    return { matches: [], error: parsed.error || 'Invalid JSONPath expression.' };
  }

  try {
    let current: PathNode[] = [{ path: '$', value: data }];
    for (const step of parsed.steps) {
      current = applyStep(current, step, data);
    }
    return { matches: current, normalizedQuery: parsed.normalized };
  } catch (err: any) {
    return { matches: [], error: err?.message || 'Failed to evaluate JSONPath.' };
  }
}

/**
 * Automatically inspect parsed JSON and generate 1-click clickable JSONPath queries
 * tailored to the user's actual data structure.
 */
export function generateJsonPathSuggestions(data: unknown): JsonPathSuggestion[] {
  if (data === undefined || data === null || typeof data !== 'object') {
    return [];
  }

  const suggestions: JsonPathSuggestion[] = [];
  const seen = new Set<string>();

  const add = (label: string, expression: string) => {
    if (seen.has(expression) || suggestions.length >= 8) return;
    const res = evaluateJsonPath(data, expression);
    if (!res.error && res.matches.length > 0) {
      seen.add(expression);
      suggestions.push({ label, expression, matchCount: res.matches.length });
    }
  };

  const inspect = (node: unknown, path: string, depth: number) => {
    if (depth > 3 || suggestions.length >= 8) return;

    if (Array.isArray(node)) {
      add(`All ${node.length} items${path === '$' ? '' : ` in ${path.split('.').pop()}`}`, `${path}[*]`);

      if (node.length >= 2) {
        add('First 2 items', `${path}[0:2]`);
      }

      const first = node[0];
      if (isPlainObject(first)) {
        const keys = Object.keys(first);
        for (const k of keys.slice(0, 3)) {
          const val = first[k];
          if (typeof val !== 'object' || val === null) {
            add(`All "${k}" values`, `${path}[*].${/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : `['${k}']`}`);
          }
        }

        // Suggest 1 intuitive filter based on actual fields in the array
        const boolKey = keys.find((k) => typeof first[k] === 'boolean');
        if (boolKey && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(boolKey)) {
          add(`Filter where ${boolKey} is true`, `${path}[?(@.${boolKey} == true)]`);
        }

        const numKey = keys.find((k) => typeof first[k] === 'number');
        if (numKey && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(numKey)) {
          const sampleNum = first[numKey] as number;
          const threshold = Math.round(sampleNum * 1.2) || 10;
          add(`Filter where ${numKey} <= ${threshold}`, `${path}[?(@.${numKey} <= ${threshold})]`);
        }
      }
      return;
    }

    if (isPlainObject(node)) {
      const keys = Object.keys(node);
      for (const k of keys.slice(0, 5)) {
        const child = node[k];
        const childPath = formatPropertyPath(path, k);
        if (Array.isArray(child) || isPlainObject(child)) {
          inspect(child, childPath, depth + 1);
        } else {
          add(`Get "${k}"`, childPath);
        }
      }
    }
  };

  inspect(data, '$', 0);

  // Add a helpful recursive descent example if we can find a repeating leaf key
  const keyCounts = new Map<string, number>();
  const countKeys = (val: unknown, depth: number) => {
    if (depth > 4 || !val || typeof val !== 'object') return;
    if (Array.isArray(val)) {
      val.slice(0, 5).forEach((item) => countKeys(item, depth + 1));
    } else {
      Object.entries(val as Record<string, unknown>).forEach(([k, v]) => {
        if (typeof v !== 'object' || v === null) {
          keyCounts.set(k, (keyCounts.get(k) || 0) + 1);
        } else {
          countKeys(v, depth + 1);
        }
      });
    }
  };
  countKeys(data, 0);

  const topRepeated = [...keyCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topRepeated && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(topRepeated[0])) {
    add(`Find every "${topRepeated[0]}" anywhere`, `$..${topRepeated[0]}`);
  }

  return suggestions;
}
