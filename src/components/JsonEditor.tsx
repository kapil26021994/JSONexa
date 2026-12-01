import React, { useState, useRef, useEffect } from 'react';
import Editor, { OnMount, loader } from '@monaco-editor/react';
import { ValidationResult } from '../types/json';
import { AlertCircle, Upload, CheckCircle2, Wrench } from 'lucide-react';

interface JsonEditorProps {
  value: string;
  onChange: (val: string) => void;
  validationResult: ValidationResult;
  theme: 'dark' | 'light';
  onFormat: () => void;
  onRepair: () => void;
  onFileUpload: (file: File) => void;
  readOnly?: boolean;
}

export const JsonEditor: React.FC<JsonEditorProps> = ({
  value,
  onChange,
  validationResult,
  theme,
  onFormat,
  onRepair,
  onFileUpload,
  readOnly = false
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [hasMonacoError, setHasMonacoError] = useState(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    loader.init().catch((err) => {
      console.warn('Monaco failed to initialize, using fallback editor:', err);
      setHasMonacoError(true);
    });
  }, []);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    setEditorLoaded(true);

    // Set custom keybinding Cmd+Enter -> Format
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onFormat();
    });
  };

  // Set error markers in Monaco editor if invalid JSON
  useEffect(() => {
    if (monacoRef.current) {
      monacoRef.current.editor.setTheme(theme === 'dark' ? 'vs-dark' : 'light');
    }
  }, [theme]);

  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;

    const model = editorRef.current.getModel();
    if (!model) return;

    if (!validationResult.isValid && validationResult.line && validationResult.column) {
      const line = Math.max(1, validationResult.line);
      const column = Math.max(1, validationResult.column);

      monacoRef.current.editor.setModelMarkers(model, 'jsonexa', [
        {
          startLineNumber: line,
          startColumn: column,
          endLineNumber: line,
          endColumn: column + 5,
          message: validationResult.error || 'Syntax Error',
          severity: monacoRef.current.MarkerSeverity.Error
        }
      ]);
    } else {
      monacoRef.current.editor.setModelMarkers(model, 'jsonexa', []);
    }
  }, [validationResult, value]);

  // Drag and Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.json') || file.type.includes('json') || file.type.includes('text')) {
        onFileUpload(file);
      }
    }
  };

  return (
    <div
      className="relative w-full h-full flex flex-col bg-white dark:bg-neutral-950 transition-colors"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Validation Error / Repair Overlay Banner */}
      {!validationResult.isValid && validationResult.error && (
        <div className="bg-red-50 dark:bg-red-950/80 border-b border-red-200 dark:border-red-900/60 px-3 sm:px-4 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-red-800 dark:text-red-200 z-10 transition-all">
          <div className="flex items-start sm:items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5 sm:mt-0" />
            <div className="min-w-0 break-words">
              <span className="font-bold">Syntax Error: </span>
              <span className="break-all">{validationResult.error}</span>
              {validationResult.line && (
                <span className="ml-1.5 inline-block font-mono bg-red-100 dark:bg-red-900/60 px-1.5 py-0.5 rounded text-[11px] font-semibold text-red-900 dark:text-red-100">
                  Line {validationResult.line}, Col {validationResult.column}
                </span>
              )}
            </div>
          </div>

          {validationResult.canBeRepaired && (
            <button
              onClick={onRepair}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer w-full sm:w-auto shrink-0 min-h-[34px]"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Auto-Fix JSON</span>
            </button>
          )}
        </div>
      )}

      {/* Editor Main Canvas */}
      <div className="relative flex-1 w-full h-full">
        {hasMonacoError ? (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            readOnly={readOnly}
            placeholder="Paste or type JSON data here..."
            className="w-full h-full p-3 sm:p-4 font-mono text-xs bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 border-none outline-none resize-none focus:ring-0 leading-relaxed"
            spellCheck={false}
          />
        ) : (
          <Editor
            height="100%"
            language="json"
            theme={theme === 'dark' ? 'vs-dark' : 'light'}
            value={value}
            onChange={(val) => onChange(val || '')}
            onMount={handleEditorDidMount}
            options={{
              readOnly,
              fontSize: isMobile ? 12 : 13,
              fontFamily: "Fira Code, JetBrains Mono, Menlo, Monaco, Consolas, monospace",
              minimap: { enabled: !isMobile, scale: 0.8 },
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              wrappingIndent: 'same',
              automaticLayout: true,
              tabSize: 2,
              formatOnPaste: true,
              formatOnType: false,
              folding: !isMobile,
              lineNumbersMinChars: isMobile ? 2 : 3,
              glyphMargin: false,
              lineDecorationsWidth: 4,
              renderLineHighlight: 'none',
              overviewRulerBorder: false,
              hideCursorInOverviewRuler: true,
              padding: { top: isMobile ? 8 : 10, bottom: isMobile ? 8 : 10 },
              scrollbar: {
                verticalScrollbarSize: isMobile ? 6 : 8,
                horizontalScrollbarSize: isMobile ? 6 : 8,
              }
            }}
            loading={
              <div className="flex items-center justify-center h-full text-xs text-neutral-400 font-mono">
                Loading Monaco Editor...
              </div>
            }
          />
        )}

        {/* Clean Empty Placeholder Overlay */}
        {(!value || !value.trim()) && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-center p-6 select-none opacity-50 z-10">
            <p className="text-xs font-mono text-neutral-500 dark:text-neutral-400">
              Paste or type JSON data here, or drag & drop a .json file
            </p>
          </div>
        )}

        {/* Drag & Drop Visual Overlay */}
        {isDragOver && (
          <div className="absolute inset-0 bg-indigo-600/20 backdrop-blur-xs border-2 border-dashed border-indigo-500 flex flex-col items-center justify-center z-30 transition-all pointer-events-none">
            <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl shadow-xl flex flex-col items-center text-center max-w-xs">
              <Upload className="w-10 h-10 text-indigo-600 dark:text-indigo-400 mb-2 animate-bounce" />
              <p className="font-bold text-sm text-neutral-900 dark:text-neutral-100">Drop `.json` file here</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Instant browser-only loading</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
