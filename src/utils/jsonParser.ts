import { IndentOption, JsonStats, TreeNodeData, ValidationResult } from '../types/json';

/**
 * Attempts to extract line and column number from standard JSON parse error messages
 */
export function extractErrorLocation(errorMsg: string, text: string): { line?: number; column?: number; position?: number } {
  // Common error formats:
  // "Unexpected token x in JSON at position 123"
  // "JSON.parse: unexpected character at line 4 column 12 of the JSON data"
  // "Unexpected token 'x', ... "is not valid JSON"

  let line = 1;
  let column = 1;
  let position: number | undefined;

  const posMatch = errorMsg.match(/at position (\d+)/i) || errorMsg.match(/position (\d+)/i);
  if (posMatch && posMatch[1]) {
    position = parseInt(posMatch[1], 10);
  } else {
    const lineColMatch = errorMsg.match(/line (\d+) column (\d+)/i);
    if (lineColMatch && lineColMatch[1] && lineColMatch[2]) {
      line = parseInt(lineColMatch[1], 10);
      column = parseInt(lineColMatch[2], 10);
      return { line, column };
    }
  }

  if (position !== undefined && position >= 0 && position <= text.length) {
    line = 1;
    column = 1;
    for (let i = 0; i < position; i++) {
      if (text[i] === '\n') {
        line++;
        column = 1;
      } else {
        column++;
      }
    }
    return { line, column, position };
  }

  return {};
}

/**
 * Smart JSON Repair algorithm
 * Cleans:
 * - Single quotes -> Double quotes
 * - Trailing commas in objects and arrays
 * - JavaScript comments (// and /* ... *\/)
 * - Unquoted object keys (e.g. key: "val" -> "key": "val")
 */
export function repairJsonText(text: string): string {
  if (!text) return '';
  // Cap repair text length to 10MB to protect against catastrophic string allocations
  let cleaned = text.length > 10000000 ? text.slice(0, 10000000).trim() : text.trim();

  // 1. Remove C-style single-line comments (// ...) and multi-line comments (/* ... */) safely
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');
  cleaned = cleaned.replace(/\/\/.*/g, '');

  // 2. Replace single quotes around simple non-nested strings: 'string' -> "string"
  cleaned = cleaned.replace(/'([^'\n\r\\]*(?:\\.[^'\n\r\\]*)*)'/g, (match, content) => {
    const escapedContent = content.replace(/"/g, '\\"');
    return `"${escapedContent}"`;
  });

  // 3. Fix unquoted object keys e.g. { name: "value" } or { foo_bar123: 123 }
  cleaned = cleaned.replace(/([{,]\s*)([a-zA-Z0-9_$]+)\s*:/g, '$1"$2":');

  // 4. Remove trailing commas before closing braces/brackets: ,} -> } and ,] -> ]
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1');

  return cleaned;
}

/**
 * Validate JSON text
 */
export function validateJson(text: string): ValidationResult {
  if (!text || text.trim() === '') {
    return {
      isValid: false,
      error: null,
      line: undefined,
      column: undefined,
      canBeRepaired: false
    };
  }

  try {
    JSON.parse(text);
    return {
      isValid: true,
      error: null
    };
  } catch (err) {
    const errorMsg = (err as Error).message || 'Invalid JSON format';
    const loc = extractErrorLocation(errorMsg, text);

    // Test if auto-repair works
    let repairedText: string | undefined;
    let canBeRepaired = false;
    try {
      const candidate = repairJsonText(text);
      JSON.parse(candidate);
      repairedText = candidate;
      canBeRepaired = true;
    } catch {
      canBeRepaired = false;
    }

    return {
      isValid: false,
      error: errorMsg,
      line: loc.line,
      column: loc.column,
      position: loc.position,
      repairedText,
      canBeRepaired
    };
  }
}

/**
 * Format JSON with specified indentation
 */
export function formatJson(text: string, indent: IndentOption): { formattedText: string; error?: string } {
  try {
    const parsed = JSON.parse(text);
    const space = indent === '2' ? 2 : indent === '4' ? 4 : '\t';
    return { formattedText: JSON.stringify(parsed, null, space) };
  } catch {
    // Attempt auto repair if direct parse fails
    try {
      const repaired = repairJsonText(text);
      const parsed = JSON.parse(repaired);
      const space = indent === '2' ? 2 : indent === '4' ? 4 : '\t';
      return { formattedText: JSON.stringify(parsed, null, space) };
    } catch (err) {
      return { formattedText: text, error: (err as Error).message };
    }
  }
}

/**
 * Minify JSON
 */
export function minifyJson(text: string): { minifiedText: string; error?: string } {
  try {
    const parsed = JSON.parse(text);
    return { minifiedText: JSON.stringify(parsed) };
  } catch {
    try {
      const repaired = repairJsonText(text);
      const parsed = JSON.parse(repaired);
      return { minifiedText: JSON.stringify(parsed) };
    } catch (err) {
      return { minifiedText: text, error: (err as Error).message };
    }
  }
}

/**
 * Compute JSON Statistics
 */
export function calculateStats(data: unknown, rawText: string): JsonStats {
  const encoder = new TextEncoder();
  const byteSize = encoder.encode(rawText).length;

  let formattedSize = 0;
  let minifiedSize = 0;

  try {
    const strFormatted = JSON.stringify(data, null, 2);
    const strMinified = JSON.stringify(data);
    formattedSize = encoder.encode(strFormatted).length;
    minifiedSize = encoder.encode(strMinified).length;
  } catch {
    formattedSize = byteSize;
    minifiedSize = byteSize;
  }

  let nodeCount = 0;
  let maxDepth = 0;
  let objectCount = 0;
  let arrayCount = 0;
  let stringCount = 0;
  let numberCount = 0;
  let booleanCount = 0;
  let nullCount = 0;

  function traverse(val: unknown, currentDepth: number) {
    nodeCount++;
    if (currentDepth > maxDepth) maxDepth = currentDepth;

    if (currentDepth > 200) {
      // Abort traversing deeper than 200 levels to prevent call stack explosion
      return;
    }

    if (val === null) {
      nullCount++;
      return;
    }

    const type = typeof val;
    if (type === 'string') {
      stringCount++;
    } else if (type === 'number') {
      numberCount++;
    } else if (type === 'boolean') {
      booleanCount++;
    } else if (Array.isArray(val)) {
      arrayCount++;
      for (const item of val) {
        traverse(item, currentDepth + 1);
      }
    } else if (type === 'object') {
      objectCount++;
      for (const k in val as Record<string, unknown>) {
        if (Object.prototype.hasOwnProperty.call(val, k)) {
          traverse((val as Record<string, unknown>)[k], currentDepth + 1);
        }
      }
    }
  }

  traverse(data, 1);

  return {
    byteSize,
    formattedSize,
    minifiedSize,
    nodeCount,
    depth: maxDepth,
    objectCount,
    arrayCount,
    stringCount,
    numberCount,
    booleanCount,
    nullCount
  };
}

/**
 * Convert parsed JSON object into Tree structure
 */
export function buildTreeNodes(data: unknown, parentPath = '$', keyName = 'root', depth = 1): TreeNodeData {
  if (depth > 100) {
    return {
      id: `${parentPath}-${keyName}`,
      key: keyName,
      value: '[Truncated: Max Recursion Depth Reached]',
      type: 'string',
      path: parentPath
    };
  }

  const type =
    data === null
      ? 'null'
      : Array.isArray(data)
      ? 'array'
      : typeof data === 'object'
      ? 'object'
      : (typeof data as 'string' | 'number' | 'boolean');

  const node: TreeNodeData = {
    id: `${parentPath}-${keyName}`,
    key: keyName,
    value: data,
    type,
    path: parentPath
  };

  if (type === 'array' && Array.isArray(data)) {
    node.itemCount = data.length;
    node.children = data.map((item, index) => {
      const childPath = `${parentPath}[${index}]`;
      return buildTreeNodes(item, childPath, String(index), depth + 1);
    });
  } else if (type === 'object' && data !== null) {
    const keys = Object.keys(data as Record<string, unknown>).filter((k) => k !== '__proto__' && k !== 'constructor');
    node.itemCount = keys.length;
    node.children = keys.map((k) => {
      // Escape keys with dots or spaces for path
      const escapedKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? `.${k}` : `["${k}"]`;
      const childPath = `${parentPath}${escapedKey}`;
      return buildTreeNodes((data as Record<string, unknown>)[k], childPath, k, depth + 1);
    });
  }

  return node;
}

