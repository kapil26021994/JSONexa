import { useState, useCallback, useRef, useEffect } from 'react';
import { IndentOption, JsonStats, TreeNodeData, ValidationResult } from '../types/json';
import { buildTreeNodes, calculateStats, formatJson, minifyJson, repairJsonText, validateJson } from '../utils/jsonParser';

// Inline worker code for instant worker spawning without path resolution issues
const WORKER_CODE = `
self.onmessage = function(e) {
  const { id, action, text, indent, data } = e.data;

  try {
    if (action === 'validate') {
      try {
        JSON.parse(text);
        self.postMessage({ id, result: { isValid: true, error: null } });
      } catch (err) {
        self.postMessage({ id, result: { isValid: false, error: err.message } });
      }
    } else if (action === 'format') {
      const space = indent === '2' ? 2 : indent === '4' ? 4 : '\\t';
      const parsed = JSON.parse(text);
      const formattedText = JSON.stringify(parsed, null, space);
      self.postMessage({ id, result: { formattedText } });
    } else if (action === 'minify') {
      const parsed = JSON.parse(text);
      const minifiedText = JSON.stringify(parsed);
      self.postMessage({ id, result: { minifiedText } });
    } else if (action === 'treeAndStats') {
      const parsed = JSON.parse(text);
      self.postMessage({ id, result: { parsed } });
    }
  } catch (err) {
    self.postMessage({ id, error: err.message });
  }
};
`;

export function useJsonWorker() {
  const [isProcessing, setIsProcessing] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const callbacksRef = useRef<Map<string, (data: any) => void>>(new Map());

  useEffect(() => {
    try {
      const blob = new Blob([WORKER_CODE], { type: 'application/javascript' });
      const worker = new Worker(URL.createObjectURL(blob));

      worker.onmessage = (e: MessageEvent) => {
        const { id, result, error } = e.data;
        const cb = callbacksRef.current.get(id);
        if (cb) {
          cb({ result, error });
          callbacksRef.current.delete(id);
        }
      };

      workerRef.current = worker;
    } catch {
      // Fallback if Blob workers are restricted
      workerRef.current = null;
    }

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  const runWorkerTask = useCallback(<T>(action: string, payload: Record<string, any>): Promise<T> => {
    return new Promise((resolve, reject) => {
      if (!workerRef.current) {
        reject(new Error('Worker not available'));
        return;
      }

      const id = Math.random().toString(36).substring(2, 9);
      callbacksRef.current.set(id, ({ result, error }) => {
        if (error) reject(new Error(error));
        else resolve(result);
      });

      workerRef.current.postMessage({ id, action, ...payload });
    });
  }, []);

  const validate = useCallback(
    async (text: string): Promise<ValidationResult> => {
      if (text.length < 50000 || !workerRef.current) {
        return validateJson(text);
      }
      setIsProcessing(true);
      try {
        const res = await runWorkerTask<ValidationResult>('validate', { text });
        return res;
      } catch {
        return validateJson(text);
      } finally {
        setIsProcessing(false);
      }
    },
    [runWorkerTask]
  );

  const format = useCallback(
    async (text: string, indent: IndentOption): Promise<{ formattedText: string; error?: string }> => {
      if (text.length < 50000 || !workerRef.current) {
        return formatJson(text, indent);
      }
      setIsProcessing(true);
      try {
        const res = await runWorkerTask<{ formattedText: string }>('format', { text, indent });
        return res;
      } catch (err) {
        return formatJson(text, indent);
      } finally {
        setIsProcessing(false);
      }
    },
    [runWorkerTask]
  );

  const minify = useCallback(
    async (text: string): Promise<{ minifiedText: string; error?: string }> => {
      if (text.length < 50000 || !workerRef.current) {
        return minifyJson(text);
      }
      setIsProcessing(true);
      try {
        const res = await runWorkerTask<{ minifiedText: string }>('minify', { text });
        return res;
      } catch {
        return minifyJson(text);
      } finally {
        setIsProcessing(false);
      }
    },
    [runWorkerTask]
  );

  return {
    validate,
    format,
    minify,
    isProcessing
  };
}
