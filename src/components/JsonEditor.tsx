import React, { useState, useRef, useEffect, useMemo } from 'react';
import Editor, { OnMount, BeforeMount, loader } from '@monaco-editor/react';
import { ValidationResult } from '../types/json';
import {
  evaluateJsonPath,
  generateJsonPathSuggestions,
} from '../utils/jsonPath';
import { JsonPathResults } from './JsonPathResults';
import { AlertCircle, Upload, Wrench, Search, X, ChevronDown, LocateFixed } from 'lucide-react';

interface JsonEditorProps {
  value: string;
  onChange: (val: string) => void;
  validationResult: ValidationResult;
  theme: 'dark' | 'light';
  onFormat: () => void;
  onRepair: () => void;
  onFileUpload: (file: File) => void;
  readOnly?: boolean;
  jumpToErrorTrigger?: number;
}

export const JsonEditor: React.FC<JsonEditorProps> = ({
  value,
  onChange,
  validationResult,
  theme,
  onFormat,
  onRepair,
  onFileUpload,
  readOnly = false,
  jumpToErrorTrigger = 0
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [hasMonacoError, setHasMonacoError] = useState(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [jsonPathQuery, setJsonPathQuery] = useState('');
  const [isResultsDismissed, setIsResultsDismissed] = useState(false);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) {
        setIsSuggestionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    loader.init().catch((err) => {
      console.warn('Monaco failed to initialize, using fallback editor:', err);
      setHasMonacoError(true);
    });
  }, []);

  const parsedValue = useMemo(() => {
    if (!validationResult.isValid || !value.trim()) return undefined;
    try {
      return JSON.parse(value);
    } catch {
      return undefined;
    }
  }, [value, validationResult.isValid]);

  const jsonPathResult = useMemo(() => {
    if (!jsonPathQuery.trim() || !validationResult.isValid || !value.trim()) {
      return { matches: [] };
    }
    return evaluateJsonPath(parsedValue, jsonPathQuery);
  }, [parsedValue, jsonPathQuery, validationResult.isValid, value]);

  // Suggest recursive `$..key` when a bare key like `price` has 0 direct matches
  const fallbackSuggestion = useMemo(() => {
    const q = jsonPathQuery.trim();
    if (
      !q ||
      !validationResult.isValid ||
      !value.trim() ||
      jsonPathResult.error ||
      jsonPathResult.matches.length > 0
    ) {
      return null;
    }
    if (/^[A-Za-z_$][A-Za-z0-9_$-]*$/.test(q)) {
      const recExpr = `$..${q}`;
      const recRes = evaluateJsonPath(parsedValue, recExpr);
      if (!recRes.error && recRes.matches.length > 0) {
        return { query: recExpr, count: recRes.matches.length };
      }
    }
    return null;
  }, [jsonPathQuery, validationResult.isValid, value, jsonPathResult, parsedValue]);

  const suggestions = useMemo(() => {
    if (!validationResult.isValid || parsedValue === undefined) return [];
    return generateJsonPathSuggestions(parsedValue);
  }, [validationResult.isValid, parsedValue]);

  const handleBeforeMount: BeforeMount = (monaco) => {
    monaco.editor.defineTheme('jsonexa-alabaster', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'string.key.json', foreground: 'C81E3D', fontStyle: 'bold' },
        { token: 'string.value.json', foreground: '15803D' },
        { token: 'number.json', foreground: 'B45309' },
        { token: 'keyword.json', foreground: '3F3F46', fontStyle: 'bold' },
      ],
      colors: {
        'editor.background': '#FFFFFF',
        'editor.foreground': '#18181B',
        'editorLineNumber.foreground': '#A1A1AA',
        'editorLineNumber.activeForeground': '#C81E3D',
        'editor.selectionBackground': '#FFE4E6',
        'editor.lineHighlightBackground': '#FAF8F5',
        'editorCursor.foreground': '#C81E3D',
      }
    });

    monaco.editor.defineTheme('jsonexa-charcoal', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'string.key.json', foreground: 'FB7185', fontStyle: 'bold' },
        { token: 'string.value.json', foreground: '34D399' },
        { token: 'number.json', foreground: 'FBBF24' },
        { token: 'keyword.json', foreground: 'D4D4D8', fontStyle: 'bold' },
      ],
      colors: {
        'editor.background': '#18181B',
        'editor.foreground': '#FAFAFA',
        'editorLineNumber.foreground': '#71717A',
        'editorLineNumber.activeForeground': '#FB7185',
        'editor.selectionBackground': '#4C0519',
        'editor.lineHighlightBackground': '#222226',
        'editorCursor.foreground': '#FB7185',
      }
    });
  };

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    monaco.editor.setTheme(theme === 'dark' ? 'jsonexa-charcoal' : 'jsonexa-alabaster');

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onFormat();
    });
  };

  useEffect(() => {
    if (monacoRef.current) {
      monacoRef.current.editor.setTheme(theme === 'dark' ? 'jsonexa-charcoal' : 'jsonexa-alabaster');
    }
  }, [theme]);

  const handleJumpToError = () => {
    if (!validationResult.line || !validationResult.column) return;

    if (editorRef.current && !hasMonacoError && !isMobile) {
      const pos = {
        lineNumber: validationResult.line,
        column: validationResult.column,
      };
      editorRef.current.revealPositionInCenter(pos);
      editorRef.current.setPosition(pos);
      editorRef.current.focus();
      return;
    }

    if (textareaRef.current && validationResult.position !== undefined) {
      const pos = validationResult.position;
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(pos, Math.min(pos + 1, value.length));
    }
  };

  useEffect(() => {
    if (jumpToErrorTrigger > 0) {
      handleJumpToError();
    }
  }, [jumpToErrorTrigger]);

  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;

    const model = editorRef.current.getModel();
    if (!model) return;

    if (!validationResult.isValid && validationResult.line && validationResult.column) {
      const lineCount = model.getLineCount();
      const line = Math.max(1, Math.min(validationResult.line, lineCount));
      const lineLength = model.getLineLength(line);
      const col = Math.max(1, Math.min(validationResult.column, lineLength + 1));
      const startColumn = col > lineLength ? Math.max(1, lineLength) : col;
      const endColumn = col > lineLength ? lineLength + 1 : Math.min(col + 1, lineLength + 1);

      monacoRef.current.editor.setModelMarkers(model, 'jsonexa', [
        {
          startLineNumber: line,
          startColumn,
          endLineNumber: line,
          endColumn,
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

  const showResultsPanel = Boolean(jsonPathQuery.trim()) && !isResultsDismissed;

  return (
    <div
      className="relative w-full h-full flex flex-col bg-[#FFFFFF] dark:bg-[#18181B] transition-colors"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* JSONPath Query Bar */}
      <div
        ref={suggestionsRef}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setIsSuggestionsOpen(false);
          }
        }}
        className="relative px-3 sm:px-4 py-1.5 bg-[#FAF8F5] dark:bg-[#222226] border-b border-[#E4DFD5] dark:border-[#323238] flex items-center gap-2 z-40"
      >
        <span className="font-mono text-[11px] font-bold text-[#C81E3D] dark:text-[#FB7185] shrink-0 select-none">
          JSONPath
        </span>

        {/* Quick Query Suggestions Picker (left-aligned so it never covers right-side Extracted Output) */}
        <div className="relative shrink-0">
          <button
            type="button"
            id="editor-jsonpath-suggestions-btn"
            onClick={() => setIsSuggestionsOpen((prev) => !prev)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
              isSuggestionsOpen
                ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white border-[#C81E3D] dark:border-[#E11D48]'
                : 'bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] border-[#DDD6CA] dark:border-[#3F3F46]'
            }`}
            title="Pick auto-detected JSONPath queries from your JSON"
          >
            <span className="hidden sm:inline">Quick Queries</span>
            <span className="sm:hidden">Paths</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {isSuggestionsOpen && (
            <div className="absolute left-0 mt-1.5 w-[min(calc(100vw-5.5rem),24rem)] rounded-xl bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] shadow-xl overflow-hidden z-50">
              <div className="px-3 py-2 bg-[#F3EFE8] dark:bg-[#222226] border-b border-[#E4DFD5] dark:border-[#323238] flex items-center justify-between">
                <span className="font-display font-bold text-xs text-[#18181B] dark:text-[#FAFAFA]">
                  {value.trim() ? 'Suggested Queries for Your JSON' : 'JSONPath Quick Syntax'}
                </span>
                <button
                  type="button"
                  onClick={() => setIsSuggestionsOpen(false)}
                  className="text-[#71717A] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {!value.trim() ? (
                <div className="p-3 space-y-2 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  <p>Paste or upload JSON to auto-detect suggested queries from your data.</p>
                  <div className="space-y-1 font-mono text-[11px] text-[#C81E3D] dark:text-[#FB7185] bg-[#FAF8F5] dark:bg-[#222226] p-2.5 rounded-lg border border-[#E4DFD5] dark:border-[#323238]">
                    <div>$..key — match key at any depth</div>
                    <div>$.items[*] — all elements in array</div>
                    <div>$.items[?(@.price &lt; 50)] — filter match</div>
                  </div>
                </div>
              ) : !validationResult.isValid ? (
                <div className="p-3 text-xs text-[#B45309] dark:text-[#FBBF24]">
                  Fix JSON syntax errors first to see path suggestions from your data.
                </div>
              ) : suggestions.length === 0 ? (
                <div className="p-3 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  Enter a JSON object or array to auto-generate query suggestions.
                </div>
              ) : (
                <div className="p-1.5 max-h-64 overflow-y-auto divide-y divide-[#F3EFE8] dark:divide-[#27272A]">
                  {suggestions.map((item) => (
                    <button
                      key={item.expression}
                      type="button"
                      onClick={() => {
                        setJsonPathQuery(item.expression);
                        setIsResultsDismissed(false);
                        setIsSuggestionsOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#222226] transition-colors cursor-pointer flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#18181B] dark:text-[#FAFAFA] truncate">
                          {item.label}
                        </div>
                        <div className="text-[11px] font-mono text-[#C81E3D] dark:text-[#FB7185] truncate">
                          {item.expression}
                        </div>
                      </div>
                      <span className="shrink-0 text-[10px] font-mono tabular-nums font-semibold text-[#15803D] dark:text-[#34D399] bg-[#ECFDF5] dark:bg-[#064E3B]/50 border border-[#A7F3D0] dark:border-[#065F46] px-1.5 py-0.5 rounded">
                        {item.matchCount}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#71717A] dark:text-[#A1A1AA] pointer-events-none" />
          <input
            type="text"
            id="editor-jsonpath-input"
            value={jsonPathQuery}
            onChange={(e) => {
              setJsonPathQuery(e.target.value);
              setIsResultsDismissed(false);
              setIsSuggestionsOpen(false);
            }}
            placeholder="Pick from Quick Queries or type path (e.g. $..price, $.items[*].name)"
            className="w-full bg-[#FFFFFF] dark:bg-[#18181B] border border-[#DDD6CA] dark:border-[#3F3F46] rounded-lg pl-8 pr-7 py-1 text-base md:text-xs font-mono text-[#18181B] dark:text-[#FAFAFA] placeholder:text-xs placeholder:text-[#71717A] dark:placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#C81E3D]"
            spellCheck={false}
          />
          {jsonPathQuery && (
            <button
              type="button"
              onClick={() => {
                setJsonPathQuery('');
                setIsResultsDismissed(false);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA] cursor-pointer"
              title="Clear JSONPath query"
              aria-label="Clear JSONPath query"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {jsonPathQuery.trim() && (
          <button
            type="button"
            onClick={() => setIsResultsDismissed((prev) => !prev)}
            className={`shrink-0 font-mono tabular-nums text-[11px] font-semibold px-2 py-1 rounded-md border cursor-pointer transition-colors ${
              !validationResult.isValid || !value.trim()
                ? 'bg-[#FFFBEB] dark:bg-[#451A03]/60 text-[#B45309] dark:text-[#FBBF24] border-[#FDE68A] dark:border-[#92400E]'
                : jsonPathResult.error
                ? 'bg-[#FFF1F2] dark:bg-[#3B0D18] text-[#C81E3D] dark:text-[#FB7185] border-[#FECDD3] dark:border-[#881337]'
                : jsonPathResult.matches.length > 0
                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/60 text-[#15803D] dark:text-[#34D399] border-[#A7F3D0] dark:border-[#065F46]'
                : 'bg-[#FFFFFF] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border-[#DDD6CA] dark:border-[#3F3F46]'
            }`}
            title={isResultsDismissed ? 'Show JSONPath results' : 'Toggle JSONPath results'}
          >
            {!value.trim()
              ? 'Empty'
              : !validationResult.isValid
              ? 'Invalid JSON'
              : jsonPathResult.error
              ? 'Syntax Error'
              : `${jsonPathResult.matches.length} ${jsonPathResult.matches.length === 1 ? 'match' : 'matches'}`}
          </button>
        )}
      </div>

      {/* Validation Error / Code-Frame Pointer & Repair Banner */}
      {!validationResult.isValid && validationResult.error && (
        <div className="bg-[#FFF1F2] dark:bg-[#3B0D18] border-b border-[#FECDD3] dark:border-[#881337] px-3 sm:px-4 py-2 flex flex-col gap-2 text-xs text-[#9F1239] dark:text-[#FECDD3] z-10 transition-all">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start sm:items-center gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 text-[#C81E3D] dark:text-[#FB7185] shrink-0 mt-0.5 sm:mt-0" />
              <div className="min-w-0 break-words">
                <span className="font-bold">Syntax Error: </span>
                <span className="break-words">{validationResult.error}</span>
                {validationResult.line !== undefined && validationResult.column !== undefined && (
                  <button
                    type="button"
                    onClick={handleJumpToError}
                    title="Jump to error location in editor"
                    className="ml-1.5 inline-flex items-center gap-1 font-mono tabular-nums bg-[#FFE4E6] hover:bg-[#FECDD3] dark:bg-[#4C0519] dark:hover:bg-[#881337] px-1.5 py-0.5 rounded text-[11px] font-semibold text-[#9F1239] dark:text-[#FDA4AF] transition-colors cursor-pointer align-middle"
                  >
                    <LocateFixed className="w-3 h-3 shrink-0" />
                    <span>
                      Line {validationResult.line}, Col {validationResult.column}
                      {validationResult.position !== undefined ? ` (Pos ${validationResult.position})` : ''}
                    </span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {validationResult.line !== undefined && validationResult.column !== undefined && (
                <button
                  type="button"
                  onClick={handleJumpToError}
                  className="flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFFFFF] dark:bg-[#222226] hover:bg-[#FFE4E6] dark:hover:bg-[#4C0519] border border-[#FECDD3] dark:border-[#881337] text-[#9F1239] dark:text-[#FDA4AF] font-semibold text-[11px] transition-colors cursor-pointer"
                >
                  <LocateFixed className="w-3 h-3" />
                  <span>Jump</span>
                </button>
              )}

              {validationResult.canBeRepaired && (
                <button
                  onClick={onRepair}
                  className="flex items-center justify-center gap-1.5 px-3 py-1 rounded-lg bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white font-semibold text-xs transition-colors cursor-pointer shrink-0"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Auto-Fix JSON</span>
                </button>
              )}
            </div>
          </div>

          {/* Exact Line & Caret Character Pointer */}
          {validationResult.snippet && (
            <button
              type="button"
              onClick={handleJumpToError}
              title="Click to focus cursor on this character"
              className="w-full text-left rounded-lg bg-[#FFFFFF] dark:bg-[#18181B] border border-[#FECDD3] dark:border-[#881337] px-2.5 py-1.5 font-mono text-[11px] leading-snug overflow-x-auto hover:border-[#C81E3D] dark:hover:border-[#FB7185] transition-colors cursor-pointer"
            >
              {(() => {
                const { lineNumber, lineText, pointerOffset, offendingChar } = validationResult.snippet;
                const lineNumStr = String(lineNumber);
                const gutterPad = ' '.repeat(lineNumStr.length);
                const before = lineText.slice(0, pointerOffset);
                const target = pointerOffset < lineText.length ? lineText[pointerOffset] : '';
                const after = pointerOffset < lineText.length ? lineText.slice(pointerOffset + 1) : '';
                const caretPad = ' '.repeat(pointerOffset);

                return (
                  <pre className="m-0 whitespace-pre font-mono text-[11px] leading-[1.45]">
                    <span className="text-[#71717A] dark:text-[#71717A] select-none">{lineNumStr} | </span>
                    <span className="text-[#18181B] dark:text-[#FAFAFA]">{before}</span>
                    {target ? (
                      <span className="bg-[#C81E3D] dark:bg-[#E11D48] text-white font-bold rounded-xs">{target}</span>
                    ) : (
                      <span className="bg-[#C81E3D] dark:bg-[#E11D48] text-white font-bold px-1 rounded-xs text-[10px]">EOF</span>
                    )}
                    <span className="text-[#18181B] dark:text-[#FAFAFA]">{after}</span>
                    {'\n'}
                    <span className="text-[#71717A] dark:text-[#71717A] select-none">{gutterPad} | </span>
                    <span className="text-[#C81E3D] dark:text-[#FB7185] font-bold">
                      {caretPad}^ {offendingChar === 'EOF' ? 'unexpected end of input' : `unexpected '${offendingChar}'`}
                    </span>
                  </pre>
                );
              })()}
            </button>
          )}
        </div>
      )}

      {/* Editor & Side-by-Side Extracted Output Container */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-y-auto md:overflow-hidden">
        {/* Editor Main Canvas */}
        <div className={`relative flex-1 min-w-0 ${showResultsPanel ? 'min-h-[160px] md:min-h-0' : 'h-full min-h-0'}`}>
          {hasMonacoError || isMobile ? (
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              readOnly={readOnly}
              placeholder="Paste or type JSON data here..."
              aria-label="JSON Editor"
              autoCorrect="off"
              autoCapitalize="none"
              className="w-full h-full p-3 sm:p-4 font-mono text-[16px] md:text-xs bg-[#FFFFFF] dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA] placeholder:text-xs placeholder:text-[#71717A] border-none outline-none resize-none focus:ring-0 leading-relaxed touch-pan-y overscroll-contain"
              spellCheck={false}
            />
          ) : (
            <Editor
              height="100%"
              language="json"
              theme={theme === 'dark' ? 'jsonexa-charcoal' : 'jsonexa-alabaster'}
              beforeMount={handleBeforeMount}
              value={value}
              onChange={(val) => onChange(val || '')}
              onMount={handleEditorDidMount}
              options={{
                readOnly,
                contextmenu: false,
                fontSize: isMobile ? 12 : 13,
                fontFamily: '"JetBrains Mono", ui-monospace, Menlo, Monaco, Consolas, monospace',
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
                  vertical: 'auto',
                  verticalScrollbarSize: isMobile ? 6 : 8,
                  horizontalScrollbarSize: isMobile ? 6 : 8,
                  alwaysConsumeMouseWheel: false,
                }
              }}
              loading={
                <div className="flex items-center justify-center h-full text-xs text-[#52525B] dark:text-[#A1A1AA] font-mono">
                  Loading editor...
                </div>
              }
            />
          )}

          {/* Clean Empty Placeholder Overlay (Desktop Monaco) */}
          {!isMobile && !hasMonacoError && (!value || !value.trim()) && (
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-center p-6 select-none z-10">
              <p className="text-xs font-mono text-[#52525B] dark:text-[#A1A1AA] opacity-85">
                Paste or type JSON data here, or drag &amp; drop a .json file
              </p>
            </div>
          )}

          {/* Drag & Drop Visual Overlay */}
          {isDragOver && (
            <div className="absolute inset-0 bg-[#C81E3D]/10 backdrop-blur-xs border-2 border-dashed border-[#C81E3D] dark:border-[#FB7185] flex flex-col items-center justify-center z-30 transition-all pointer-events-none">
              <div className="bg-[#FFFFFF] dark:bg-[#222226] p-4 rounded-xl border border-[#E4DFD5] dark:border-[#3F3F46] shadow-lg flex flex-col items-center text-center max-w-xs">
                <Upload className="w-9 h-9 text-[#C81E3D] dark:text-[#FB7185] mb-2" />
                <p className="font-display font-bold text-sm text-[#18181B] dark:text-[#FAFAFA]">Drop .json file here</p>
                <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-1">Instant browser-only loading</p>
              </div>
            </div>
          )}
        </div>

        {/* Side-by-Side Extracted Output Panel (Desktop) / Stacked Panel (Mobile) */}
        {showResultsPanel && (
          <JsonPathResults
            query={jsonPathQuery}
            result={jsonPathResult}
            isJsonValid={validationResult.isValid}
            hasInput={Boolean(value.trim())}
            onApplyToEditor={readOnly ? undefined : (extracted) => onChange(extracted)}
            fallbackQuery={fallbackSuggestion?.query}
            fallbackCount={fallbackSuggestion?.count}
            onSelectQuery={(q) => setJsonPathQuery(q)}
            onClose={() => setIsResultsDismissed(true)}
            className="h-44 md:h-full md:w-[44%] lg:w-[42%] shrink-0 border-t md:border-t-0 md:border-l border-[#E4DFD5] dark:border-[#323238] z-10"
          />
        )}
      </div>
    </div>
  );
};
