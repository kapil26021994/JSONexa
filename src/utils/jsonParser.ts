import { ErrorSnippet, IndentOption, JsonStats, TreeNodeData, ValidationResult } from '../types/json';

/**
 * Convert a 0-based character offset into 1-based line and column numbers (CRLF-safe).
 */
export function positionToLineCol(text: string, position: number): { line: number; column: number } {
  const clamped = Math.max(0, Math.min(position, text.length));
  let line = 1;
  let column = 1;
  for (let i = 0; i < clamped; i++) {
    const ch = text[i];
    if (ch === '\n') {
      line++;
      column = 1;
    } else if (ch !== '\r') {
      column++;
    }
  }
  return { line, column };
}

/**
 * Convert 1-based line and column numbers back into a 0-based character offset.
 */
export function lineColToPosition(text: string, line: number, column: number): number {
  let curLine = 1;
  let curCol = 1;
  for (let i = 0; i < text.length; i++) {
    if (curLine === line && curCol === column) return i;
    const ch = text[i];
    if (ch === '\n') {
      if (curLine === line) return i;
      curLine++;
      curCol = 1;
    } else if (ch !== '\r') {
      curCol++;
    }
  }
  return text.length;
}

/**
 * Deterministic RFC 8259 JSON scanner used when native JSON.parse error messages
 * omit position/line/column (e.g. V8 "Unexpected token 'u', ... is not valid JSON" or Safari).
 */
export function findExactJsonSyntaxError(text: string): { position: number; message: string } | null {
  let i = 0;
  const len = text.length;

  const skipWhitespace = () => {
    while (i < len) {
      const code = text.charCodeAt(i);
      if (code === 0x20 || code === 0x09 || code === 0x0a || code === 0x0d) {
        i++;
      } else {
        break;
      }
    }
  };

  const isDigit = (c: number) => c >= 0x30 && c <= 0x39;
  const isHex = (c: number) =>
    (c >= 0x30 && c <= 0x39) ||
    (c >= 0x41 && c <= 0x46) ||
    (c >= 0x61 && c <= 0x66);

  const parseString = (): { position: number; message: string } | null => {
    // Assumes text[i] === '"'
    i++;
    while (i < len) {
      const code = text.charCodeAt(i);
      if (code === 0x22) {
        // Closing quote
        i++;
        return null;
      }
      if (code === 0x5c) {
        // Escape sequence
        i++;
        if (i >= len) {
          return { position: len, message: 'Unterminated escape sequence in string literal' };
        }
        const esc = text[i];
        if (esc === '"' || esc === '\\' || esc === '/' || esc === 'b' || esc === 'f' || esc === 'n' || esc === 'r' || esc === 't') {
          i++;
        } else if (esc === 'u') {
          i++;
          for (let h = 0; h < 4; h++) {
            if (i >= len) {
              return { position: len, message: 'Incomplete Unicode escape sequence in string literal' };
            }
            if (!isHex(text.charCodeAt(i))) {
              return { position: i, message: `Invalid Unicode escape character '${text[i]}'` };
            }
            i++;
          }
        } else {
          return { position: i, message: `Invalid escape sequence '\\${esc}' in string literal` };
        }
      } else if (code < 0x20) {
        return { position: i, message: 'Unescaped control character in string literal' };
      } else {
        i++;
      }
    }
    return { position: len, message: 'Unterminated string literal' };
  };

  const parseNumber = (): { position: number; message: string } | null => {
    if (text[i] === '-') {
      i++;
      if (i >= len || !isDigit(text.charCodeAt(i))) {
        return { position: i, message: 'Expected digit after minus sign in number' };
      }
    }
    if (text[i] === '0') {
      i++;
      if (i < len && isDigit(text.charCodeAt(i))) {
        return { position: i, message: 'Leading zeros are not allowed in JSON numbers' };
      }
    } else if (isDigit(text.charCodeAt(i))) {
      while (i < len && isDigit(text.charCodeAt(i))) i++;
    } else {
      return { position: i, message: `Invalid number token '${text[i] ?? 'EOF'}'` };
    }

    if (i < len && text[i] === '.') {
      i++;
      if (i >= len || !isDigit(text.charCodeAt(i))) {
        return { position: i, message: 'Expected digit after decimal point in number' };
      }
      while (i < len && isDigit(text.charCodeAt(i))) i++;
    }

    if (i < len && (text[i] === 'e' || text[i] === 'E')) {
      i++;
      if (i < len && (text[i] === '+' || text[i] === '-')) i++;
      if (i >= len || !isDigit(text.charCodeAt(i))) {
        return { position: i, message: 'Expected digit in number exponent' };
      }
      while (i < len && isDigit(text.charCodeAt(i))) i++;
    }
    return null;
  };

  const parseLiteral = (literal: string): { position: number; message: string } | null => {
    const start = i;
    for (let k = 0; k < literal.length; k++) {
      if (i >= len) {
        return { position: len, message: `Unexpected end of JSON input (expected '${literal}')` };
      }
      if (text[i] !== literal[k]) {
        return { position: start, message: `Unexpected token '${text[start]}'` };
      }
      i++;
    }
    return null;
  };

  const parseValue = (depth: number): { position: number; message: string } | null => {
    if (depth > 512) {
      return { position: i, message: 'Maximum JSON nesting depth exceeded' };
    }
    skipWhitespace();
    if (i >= len) {
      return { position: len, message: 'Unexpected end of JSON input' };
    }

    const ch = text[i];
    if (ch === '{') {
      i++;
      skipWhitespace();
      if (i >= len) {
        return { position: len, message: "Expected property name or '}' in object" };
      }
      if (text[i] === '}') {
        i++;
        return null;
      }
      while (true) {
        skipWhitespace();
        if (i >= len) {
          return { position: len, message: 'Unexpected end of JSON input inside object' };
        }
        if (text[i] !== '"') {
          if (text[i] === "'") {
            return { position: i, message: "Unexpected single quote ''' (JSON property names must use double quotes)" };
          }
          return { position: i, message: `Expected double-quoted property name, found '${text[i]}'` };
        }
        const keyErr = parseString();
        if (keyErr) return keyErr;

        skipWhitespace();
        if (i >= len) {
          return { position: len, message: "Expected ':' after property name" };
        }
        if (text[i] !== ':') {
          return { position: i, message: `Expected ':' after property name, found '${text[i]}'` };
        }
        i++;

        const valErr = parseValue(depth + 1);
        if (valErr) return valErr;

        skipWhitespace();
        if (i >= len) {
          return { position: len, message: "Expected ',' or '}' after property value" };
        }
        if (text[i] === '}') {
          i++;
          return null;
        }
        if (text[i] === ',') {
          i++;
          continue;
        }
        return { position: i, message: `Expected ',' or '}' after property value, found '${text[i]}'` };
      }
    }

    if (ch === '[') {
      i++;
      skipWhitespace();
      if (i >= len) {
        return { position: len, message: "Expected value or ']' in array" };
      }
      if (text[i] === ']') {
        i++;
        return null;
      }
      while (true) {
        const elemErr = parseValue(depth + 1);
        if (elemErr) return elemErr;

        skipWhitespace();
        if (i >= len) {
          return { position: len, message: "Expected ',' or ']' after array element" };
        }
        if (text[i] === ']') {
          i++;
          return null;
        }
        if (text[i] === ',') {
          i++;
          continue;
        }
        return { position: i, message: `Expected ',' or ']' after array element, found '${text[i]}'` };
      }
    }

    if (ch === '"') return parseString();
    if (ch === '-' || isDigit(text.charCodeAt(i))) return parseNumber();
    if (ch === 't') return parseLiteral('true');
    if (ch === 'f') return parseLiteral('false');
    if (ch === 'n') return parseLiteral('null');
    if (ch === "'") {
      return { position: i, message: "Unexpected single quote ''' (JSON strings must use double quotes)" };
    }
    return { position: i, message: `Unexpected token '${ch}'` };
  };

  const rootErr = parseValue(0);
  if (rootErr) return rootErr;

  skipWhitespace();
  if (i < len) {
    return { position: i, message: `Unexpected token '${text[i]}' after JSON value` };
  }
  return null;
}

/**
 * Attempts to extract exact line, column, and character position from parse errors,
 * falling back to our deterministic RFC 8259 scanner whenever native error messages lack coordinates.
 */
export function extractErrorLocation(errorMsg: string, text: string): { line?: number; column?: number; position?: number } {
  const posMatch = errorMsg.match(/at position (\d+)/i) || errorMsg.match(/position (\d+)/i);
  if (posMatch && posMatch[1]) {
    const position = Math.max(0, Math.min(parseInt(posMatch[1], 10), text.length));
    const { line, column } = positionToLineCol(text, position);
    return { line, column, position };
  }

  const lineColMatch = errorMsg.match(/line (\d+)\s*(?:,\s*)?column (\d+)/i);
  if (lineColMatch && lineColMatch[1] && lineColMatch[2]) {
    const line = Math.max(1, parseInt(lineColMatch[1], 10));
    const column = Math.max(1, parseInt(lineColMatch[2], 10));
    const position = lineColToPosition(text, line, column);
    return { line, column, position };
  }

  const exact = findExactJsonSyntaxError(text);
  if (exact) {
    const { line, column } = positionToLineCol(text, exact.position);
    return { line, column, position: exact.position };
  }

  return {};
}

/**
 * Builds a windowed single-line code-frame snippet and 0-based caret pointer offset
 * aligned precisely to the offending character (even with tabs or long minified lines).
 */
export function buildErrorSnippet(text: string, line: number, column: number): ErrorSnippet {
  const lines = text.split(/\r?\n/);
  const safeLineNum = Math.max(1, Math.min(line, Math.max(1, lines.length)));
  const rawLine = lines[safeLineNum - 1] ?? '';
  const rawColIdx = Math.max(0, Math.min(column - 1, rawLine.length));

  const offendingChar =
    rawColIdx < rawLine.length
      ? rawLine[rawColIdx] === '\t'
        ? 'TAB'
        : rawLine[rawColIdx] === ' '
        ? 'SPACE'
        : rawLine[rawColIdx]
      : 'EOF';

  // Expand tabs into 2 spaces so visual alignment matches pointerOffset 1:1
  let expandedLine = '';
  let expandedPointer = 0;
  for (let idx = 0; idx < rawLine.length; idx++) {
    const ch = rawLine[idx];
    if (ch === '\t') {
      if (idx < rawColIdx) expandedPointer += 2;
      expandedLine += '  ';
    } else {
      if (idx < rawColIdx) expandedPointer += 1;
      expandedLine += ch;
    }
  }

  const MAX_WIDTH = 72;
  let lineText = expandedLine;
  let pointerOffset = expandedPointer;
  let clippedStart = false;
  let clippedEnd = false;

  if (expandedLine.length > MAX_WIDTH) {
    const start = Math.max(0, Math.min(expandedPointer - 32, expandedLine.length - MAX_WIDTH));
    const end = Math.min(expandedLine.length, start + MAX_WIDTH);
    clippedStart = start > 0;
    clippedEnd = end < expandedLine.length;
    lineText =
      (clippedStart ? '…' : '') +
      expandedLine.slice(start, end) +
      (clippedEnd ? '…' : '');
    pointerOffset = expandedPointer - start + (clippedStart ? 1 : 0);
  }

  return {
    lineNumber: safeLineNum,
    lineText,
    pointerOffset: Math.max(0, pointerOffset),
    offendingChar,
    clippedStart,
    clippedEnd,
  };
}

/**
 * Stateful recursive-descent JSON Repair engine.
 * Safely repairs without corrupting valid string contents (like URLs containing // or apostrophes):
 * - Strips Markdown code fences (```json ... ```) and JSONP wrappers
 * - Strips // and /* *\/ comments outside strings
 * - Normalizes single quotes & smart quotes -> double quotes
 * - Quotes unquoted object keys & unquoted string values
 * - Completes/normalizes boolean & null literals (tr -> true, fal -> false, True/False/None/undefined/NaN)
 * - Fixes missing commas, duplicate commas, trailing commas, and missing colons
 * - Closes unterminated strings and unclosed { } / [ ] brackets
 * - Normalizes malformed numbers (+5, .5, 5., 007)
 * - Wraps NDJSON / multiple root values into a JSON array
 */
export function repairJsonText(text: string): string {
  if (!text) return '';
  let src = (text.length > 10000000 ? text.slice(0, 10000000) : text).trim();
  if (!src) return '';

  // Strip surrounding Markdown code fences if present
  const fenceMatch = src.match(/^```(?:json|jsonc|json5|javascript|js)?\s*\r?\n([\s\S]*?)\r?\n```\s*$/i);
  if (fenceMatch && fenceMatch[1]) {
    src = fenceMatch[1].trim();
  }

  // Strip simple JSONP wrapper like callback({...});
  const jsonpMatch = src.match(/^[A-Za-z_$][A-Za-z0-9_$.]*\s*\(\s*([\s\S]*?)\s*\)\s*;?$/);
  if (jsonpMatch && jsonpMatch[1] && (jsonpMatch[1].startsWith('{') || jsonpMatch[1].startsWith('['))) {
    src = jsonpMatch[1].trim();
  }

  const len = src.length;
  let i = 0;
  const out: string[] = [];

  const isWs = (ch: string) => ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r';
  const isDigit = (c: number) => c >= 0x30 && c <= 0x39;
  const isHex = (c: number) =>
    (c >= 0x30 && c <= 0x39) ||
    (c >= 0x41 && c <= 0x46) ||
    (c >= 0x61 && c <= 0x66);
  const isQuote = (ch: string) => ch === '"' || ch === "'" || ch === '“' || ch === '”' || ch === '‘' || ch === '’';
  const matchingCloseQuote = (open: string) => {
    if (open === '“') return '”';
    if (open === '‘') return '’';
    return open;
  };

  const skipWsAndComments = () => {
    while (i < len) {
      const ch = src[i];
      if (isWs(ch)) {
        i++;
        continue;
      }
      if (ch === '/' && i + 1 < len && src[i + 1] === '/') {
        i += 2;
        while (i < len && src[i] !== '\n' && src[i] !== '\r') i++;
        continue;
      }
      if (ch === '/' && i + 1 < len && src[i + 1] === '*') {
        i += 2;
        while (i + 1 < len && !(src[i] === '*' && src[i + 1] === '/')) i++;
        i = i + 1 < len ? i + 2 : len;
        continue;
      }
      break;
    }
  };

  // Detect if the line right after an unclosed string starts a new JSON property/delimiter
  const looksLikeNextJsonTokenOnNewline = (newlineIdx: number): boolean => {
    let k = newlineIdx + 1;
    while (k < len && (src[k] === ' ' || src[k] === '\t' || src[k] === '\r')) k++;
    if (k >= len) return true;
    const next = src[k];
    if (next === '}' || next === ']' || next === ',') return true;
    if (next === '"' || next === "'") {
      // Check if it looks like "key":
      let q = k + 1;
      while (q < len && src[q] !== next && src[q] !== '\n' && src[q] !== '\r') q++;
      if (q < len && src[q] === next) {
        q++;
        while (q < len && (src[q] === ' ' || src[q] === '\t')) q++;
        if (src[q] === ':') return true;
      }
    }
    if (/^[A-Za-z_$]/.test(next)) {
      let w = k;
      while (w < len && /[A-Za-z0-9_$-]/.test(src[w])) w++;
      while (w < len && (src[w] === ' ' || src[w] === '\t')) w++;
      if (src[w] === ':') return true;
    }
    return false;
  };

  const parseString = (): boolean => {
    const open = src[i];
    const close = matchingCloseQuote(open);
    i++;
    out.push('"');

    while (i < len) {
      const ch = src[i];
      if (ch === close || (open === '“' && ch === '"') || (open === '‘' && ch === "'")) {
        i++;
        out.push('"');
        return true;
      }
      if (ch === '\\') {
        if (i + 1 >= len) {
          i++;
          break;
        }
        const esc = src[i + 1];
        if (esc === "'" && (open === "'" || open === '‘')) {
          out.push("'");
          i += 2;
        } else if (esc === '"' || esc === '\\' || esc === '/' || esc === 'b' || esc === 'f' || esc === 'n' || esc === 'r' || esc === 't') {
          out.push('\\', esc);
          i += 2;
        } else if (
          esc === 'u' &&
          i + 5 < len &&
          isHex(src.charCodeAt(i + 2)) &&
          isHex(src.charCodeAt(i + 3)) &&
          isHex(src.charCodeAt(i + 4)) &&
          isHex(src.charCodeAt(i + 5))
        ) {
          out.push(src.slice(i, i + 6));
          i += 6;
        } else {
          out.push('\\\\', esc === '"' ? '\\"' : esc);
          i += 2;
        }
        continue;
      }
      if (ch === '"') {
        out.push('\\"');
        i++;
        continue;
      }
      if (ch === '\n' || ch === '\r') {
        if (looksLikeNextJsonTokenOnNewline(ch === '\r' && src[i + 1] === '\n' ? i + 1 : i)) {
          // Missing closing quote at end of line
          out.push('"');
          return true;
        }
        if (ch === '\n') out.push('\\n');
        i++;
        continue;
      }
      const code = ch.charCodeAt(0);
      if (code < 0x20) {
        if (code === 0x09) out.push('\\t');
        else out.push(`\\u${code.toString(16).padStart(4, '0')}`);
        i++;
        continue;
      }
      out.push(ch);
      i++;
    }

    // Unterminated string at EOF
    out.push('"');
    return true;
  };

  const parseNumber = (): boolean => {
    const start = i;
    const buf: string[] = [];

    if (src[i] === '+') {
      i++;
    } else if (src[i] === '-') {
      buf.push('-');
      i++;
    }

    if (i < len && src[i] === '.') {
      buf.push('0');
    } else if (i < len && isDigit(src.charCodeAt(i))) {
      // Strip redundant leading zeros (e.g. 007 -> 7)
      while (i + 1 < len && src[i] === '0' && isDigit(src.charCodeAt(i + 1))) {
        i++;
      }
      while (i < len && isDigit(src.charCodeAt(i))) {
        buf.push(src[i]);
        i++;
      }
    } else {
      // Malformed standalone '-' or '+'
      if (i === start) i++;
      out.push(JSON.stringify(src.slice(start, i)));
      return true;
    }

    if (i < len && src[i] === '.') {
      buf.push('.');
      i++;
      if (i < len && isDigit(src.charCodeAt(i))) {
        while (i < len && isDigit(src.charCodeAt(i))) {
          buf.push(src[i]);
          i++;
        }
      } else {
        buf.push('0');
      }
    }

    if (i < len && (src[i] === 'e' || src[i] === 'E')) {
      buf.push('e');
      i++;
      if (i < len && (src[i] === '+' || src[i] === '-')) {
        buf.push(src[i]);
        i++;
      }
      if (i < len && isDigit(src.charCodeAt(i))) {
        while (i < len && isDigit(src.charCodeAt(i))) {
          buf.push(src[i]);
          i++;
        }
      } else {
        buf.push('0');
      }
    }

    out.push(buf.join(''));
    return true;
  };

  const normalizeKeyword = (word: string): string | null => {
    const lower = word.toLowerCase();
    if (lower === 'true' || lower === 't' || lower === 'tr' || lower === 'tru') return 'true';
    if (lower === 'false' || lower === 'f' || lower === 'fa' || lower === 'fal' || lower === 'fals') return 'false';
    if (
      lower === 'null' ||
      lower === 'n' ||
      lower === 'nu' ||
      lower === 'nul' ||
      lower === 'none' ||
      lower === 'undefined' ||
      lower === 'nan' ||
      lower === 'infinity' ||
      lower === '-infinity'
    ) {
      return 'null';
    }
    return null;
  };

  const parseKeywordOrUnquotedValue = (): boolean => {
    const start = i;
    // Read single token first
    while (i < len) {
      const ch = src[i];
      if (isWs(ch) || ch === ',' || ch === '}' || ch === ']' || ch === ':' || ch === '"' || ch === "'") {
        break;
      }
      if (ch === '/' && i + 1 < len && (src[i + 1] === '/' || src[i + 1] === '*')) {
        break;
      }
      i++;
    }
    const firstWord = src.slice(start, i);
    if (!firstWord) return false;

    const kw = normalizeKeyword(firstWord);
    if (kw) {
      out.push(kw);
      return true;
    }

    // Consume remaining unquoted words on the same line up to a JSON structural delimiter
    while (i < len) {
      const ch = src[i];
      if (ch === '\n' || ch === '\r' || ch === ',' || ch === '}' || ch === ']') break;
      if (ch === '/' && i + 1 < len && (src[i + 1] === '/' || src[i + 1] === '*')) break;
      i++;
    }
    const fullText = src.slice(start, i).trim();
    out.push(JSON.stringify(fullText));
    return true;
  };

  const parseObject = (depth: number): boolean => {
    out.push('{');
    i++; // consume '{'
    let first = true;

    while (i < len) {
      skipWsAndComments();
      if (i >= len) break;

      const ch = src[i];
      if (ch === '}') {
        i++;
        out.push('}');
        return true;
      }
      if (ch === ']') {
        // Auto-close missing '}' before enclosing ']'
        out.push('}');
        return true;
      }
      if (ch === ',') {
        i++;
        continue;
      }

      if (!first) out.push(',');

      // Parse property key
      if (isQuote(ch)) {
        parseString();
      } else if (ch !== '{' && ch !== '[' && ch !== ':') {
        const keyStart = i;
        while (i < len) {
          const kc = src[i];
          if (kc === ':' || kc === ',' || kc === '}' || kc === ']' || isWs(kc)) break;
          i++;
        }
        const key = src.slice(keyStart, i);
        out.push(JSON.stringify(key));
      } else {
        // Stray punctuation inside object
        if (!first) out.pop();
        i++;
        continue;
      }

      skipWsAndComments();
      if (i < len && src[i] === ':') {
        i++;
      }
      out.push(':');

      skipWsAndComments();
      if (i >= len || src[i] === '}' || src[i] === ']' || src[i] === ',') {
        out.push('null');
      } else {
        const ok = parseValue(depth + 1);
        if (!ok) {
          out.push('null');
          if (i < len && src[i] !== '}' && src[i] !== ']' && src[i] !== ',') {
            i++;
          }
        }
      }

      first = false;
    }

    out.push('}');
    return true;
  };

  const parseArray = (depth: number): boolean => {
    out.push('[');
    i++; // consume '['
    let first = true;

    while (i < len) {
      skipWsAndComments();
      if (i >= len) break;

      const ch = src[i];
      if (ch === ']') {
        i++;
        out.push(']');
        return true;
      }
      if (ch === '}') {
        // Auto-close missing ']' before enclosing '}'
        out.push(']');
        return true;
      }
      if (ch === ',') {
        i++;
        continue;
      }

      if (!first) out.push(',');
      const ok = parseValue(depth + 1);
      if (!ok) {
        if (!first) out.pop();
        i++;
        continue;
      }
      first = false;
    }

    out.push(']');
    return true;
  };

  const parseValue = (depth: number): boolean => {
    if (depth > 512) return false;
    skipWsAndComments();
    if (i >= len) return false;

    const ch = src[i];
    if (ch === '{') return parseObject(depth);
    if (ch === '[') return parseArray(depth);
    if (isQuote(ch)) return parseString();
    if (ch === '-' || ch === '+' || ch === '.' || isDigit(ch.charCodeAt(0))) {
      // Handle -Infinity cleanly
      if (ch === '-' && src.slice(i, i + 9).toLowerCase() === '-infinity') {
        return parseKeywordOrUnquotedValue();
      }
      return parseNumber();
    }
    if (ch === ',' || ch === '}' || ch === ']' || ch === ':') {
      return false;
    }
    return parseKeywordOrUnquotedValue();
  };

  const parsedFirst = parseValue(0);
  if (!parsedFirst) return src;

  skipWsAndComments();
  if (i < len) {
    // Check if there are additional root JSON values (e.g. NDJSON lines)
    const firstResult = out.join('');
    const extraValues: string[] = [firstResult];
    while (i < len) {
      skipWsAndComments();
      if (i >= len) break;
      if (src[i] === ',' || src[i] === '}' || src[i] === ']' || src[i] === ';') {
        i++;
        continue;
      }
      out.length = 0;
      const ok = parseValue(0);
      if (ok && out.length > 0) {
        extraValues.push(out.join(''));
      } else {
        i++;
      }
    }
    if (extraValues.length > 1) {
      return `[${extraValues.join(',')}]`;
    }
    return firstResult;
  }

  return out.join('');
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
      position: undefined,
      snippet: undefined,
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
    const snippet =
      loc.line !== undefined && loc.column !== undefined
        ? buildErrorSnippet(text, loc.line, loc.column)
        : undefined;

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
      snippet,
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

