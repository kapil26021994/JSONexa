/**
 * Lightweight & robust multi-format converters for global developers:
 * - JSON to YAML
 * - JSON to XML
 * - JSON to Base64 / Base64 to JSON
 */

export function jsonToYaml(obj: any, indentLevel = 0): string {
  if (obj === null || obj === undefined) return 'null';
  const indent = '  '.repeat(indentLevel);

  if (typeof obj === 'boolean' || typeof obj === 'number') {
    return String(obj);
  }

  if (typeof obj === 'string') {
    if (obj.includes('\n') || obj.includes(':') || obj.includes('#')) {
      return `"${obj.replace(/"/g, '\\"')}"`;
    }
    return obj || '""';
  }

  if (Array.isArray(obj)) {
    if (obj.length === 0) return '[]';
    return obj
      .map((item) => {
        if (typeof item === 'object' && item !== null) {
          const formatted = jsonToYaml(item, indentLevel + 1).trimStart();
          return `${indent}- ${formatted}`;
        }
        return `${indent}- ${jsonToYaml(item, indentLevel)}`;
      })
      .join('\n');
  }

  if (typeof obj === 'object') {
    const keys = Object.keys(obj);
    if (keys.length === 0) return '{}';
    return keys
      .map((key) => {
        const val = obj[key];
        if (typeof val === 'object' && val !== null) {
          return `${indent}${key}:\n${jsonToYaml(val, indentLevel + 1)}`;
        }
        return `${indent}${key}: ${jsonToYaml(val, indentLevel)}`;
      })
      .join('\n');
  }

  return String(obj);
}

export function jsonToXml(obj: any, rootName = 'root', indentLevel = 0): string {
  const indent = '  '.repeat(indentLevel);

  if (obj === null || obj === undefined) {
    return `${indent}<${rootName} />`;
  }

  if (typeof obj !== 'object') {
    const escaped = String(obj)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return `${indent}<${rootName}>${escaped}</${rootName}>`;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => jsonToXml(item, 'item', indentLevel)).join('\n');
  }

  const keys = Object.keys(obj);
  if (keys.length === 0) {
    return `${indent}<${rootName} />`;
  }

  const children = keys
    .map((key) => {
      const sanitizedKey = key.replace(/[^a-zA-Z0-9_.-]/g, '_');
      return jsonToXml(obj[key], sanitizedKey, indentLevel + 1);
    })
    .join('\n');

  return `${indent}<${rootName}>\n${children}\n${indent}</${rootName}>`;
}

export function jsonToBase64(jsonString: string): string {
  try {
    return btoa(unescape(encodeURIComponent(jsonString)));
  } catch (err) {
    throw new Error('Failed to encode to Base64');
  }
}

export function base64ToJson(base64String: string): string {
  try {
    const decoded = decodeURIComponent(escape(atob(base64String.trim())));
    JSON.parse(decoded); // Validate JSON
    return decoded;
  } catch (err) {
    throw new Error('Invalid Base64 string or non-JSON content');
  }
}
