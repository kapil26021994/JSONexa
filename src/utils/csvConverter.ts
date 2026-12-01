/**
 * Utility to convert JSON payload (arrays/objects) into downloadable CSV text format
 */

export interface CsvConversionResult {
  success: boolean;
  csv: string;
  error?: string;
  rowCount?: number;
  columnCount?: number;
}

export function jsonToCsv(data: unknown): CsvConversionResult {
  if (data === null || data === undefined) {
    return {
      success: false,
      csv: '',
      error: 'JSON payload is empty or null.'
    };
  }

  let rows: Record<string, unknown>[] = [];

  if (Array.isArray(data)) {
    if (data.length === 0) {
      return {
        success: false,
        csv: '',
        error: 'JSON array is empty.'
      };
    }

    // Check if array items are objects or primitives
    const isObjectArray = data.some((item) => item !== null && typeof item === 'object');

    if (isObjectArray) {
      rows = data.map((item) => {
        if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
          return item as Record<string, unknown>;
        } else {
          return { value: item };
        }
      });
    } else {
      // Primitive array e.g. [1, 2, 3] or ["a", "b"]
      rows = data.map((item) => ({ value: item }));
    }
  } else if (typeof data === 'object') {
    // Single object, e.g. { a: 1, b: 2 }
    rows = [data as Record<string, unknown>];
  } else {
    // Primitive root e.g. "hello" or 123
    rows = [{ value: data }];
  }

  // Collect all unique column headers across all objects in array
  const headersSet = new Set<string>();
  rows.forEach((row) => {
    if (row && typeof row === 'object') {
      Object.keys(row).forEach((k) => headersSet.add(k));
    }
  });

  const headers = Array.from(headersSet);
  if (headers.length === 0) {
    return {
      success: false,
      csv: '',
      error: 'No key-value properties found to generate CSV columns.'
    };
  }

  // Format CSV row cell value with RFC 4180 compliant escaping and formula injection protection
  const formatCell = (val: unknown): string => {
    if (val === null || val === undefined) {
      return '""';
    }

    let str: string;
    if (typeof val === 'object') {
      try {
        str = JSON.stringify(val);
      } catch {
        str = String(val);
      }
    } else {
      str = String(val);
    }

    // Prevent CSV Formula Injection in spreadsheet software (Excel, Calc)
    // If text starts with =, +, -, @, \t, or \r, prefix with a single quote '
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }

    // Escape double quotes inside string by doubling them: " -> ""
    const escaped = str.replace(/"/g, '""');
    return `"${escaped}"`;
  };

  const csvHeaderLine = headers.map((h) => formatCell(h)).join(',');
  const csvDataLines = rows.map((row) => {
    return headers.map((h) => formatCell(row ? row[h] : undefined)).join(',');
  });

  const csv = [csvHeaderLine, ...csvDataLines].join('\n');

  return {
    success: true,
    csv,
    rowCount: rows.length,
    columnCount: headers.length
  };
}
