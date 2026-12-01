import React, { useState, useRef } from 'react';
import { IndentOption } from '../types/json';
import { 
  Zap, 
  Minimize2, 
  Wrench, 
  Copy, 
  Download, 
  Upload, 
  Trash2, 
  Check,
  Sparkles,
  FileSpreadsheet,
  FileText,
  ChevronDown,
  Printer,
  Share2,
  FileCode
} from 'lucide-react';

interface ToolbarProps {
  indent: IndentOption;
  setIndent: (indent: IndentOption) => void;
  onFormat: () => void;
  onMinify: () => void;
  onRepair: () => void;
  onCopy: () => void;
  onDownload: () => void;
  onPrint?: () => void;
  onOpenConvert?: () => void;
  onOpenShare?: () => void;
  onExportCsv?: () => void;
  onFileUpload: (file: File) => void;
  onClear: () => void;
  isCopied: boolean;
  isValid: boolean;
  canBeRepaired?: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  indent,
  setIndent,
  onFormat,
  onMinify,
  onRepair,
  onCopy,
  onDownload,
  onPrint,
  onOpenConvert,
  onOpenShare,
  onExportCsv,
  onFileUpload,
  onClear,
  isCopied,
  canBeRepaired
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileUpload(e.target.files[0]);
      e.target.value = '';
    }
  };

  return (
    <div className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 px-4 py-2 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        
        {/* Left Actions: Format, Minify, Repair & Indent */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Format / Beautify */}
          <button
            onClick={onFormat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
            title="Format & Beautify JSON (Cmd + Enter)"
            id="format-btn"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Format</span>
            <span className="hidden sm:inline text-[10px] bg-indigo-500/60 px-1 py-0.2 rounded font-mono font-normal">
              ⌘↵
            </span>
          </button>

          {/* Minify */}
          <button
            onClick={onMinify}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-200/80 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold transition-colors cursor-pointer"
            title="Minify & Compress JSON"
            id="minify-btn"
          >
            <Minimize2 className="w-3.5 h-3.5 text-neutral-500" />
            <span>Minify</span>
          </button>

          {/* Fix / Auto-Repair JSON */}
          <button
            onClick={onRepair}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              canBeRepaired
                ? 'bg-amber-500 hover:bg-amber-600 text-white animate-pulse shadow-xs'
                : 'bg-neutral-200/80 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200'
            }`}
            title="Fix single quotes, trailing commas, comments & unquoted keys"
            id="repair-btn"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Fix JSON</span>
            {canBeRepaired && <Sparkles className="w-3 h-3 text-amber-200" />}
          </button>

          <div className="h-4 w-px bg-neutral-300 dark:bg-neutral-700 mx-0.5 hidden sm:block" />

          {/* Indent Selector */}
          <div className="flex items-center gap-1 bg-neutral-200/60 dark:bg-neutral-800/80 px-2 py-1 rounded-lg border border-neutral-300/50 dark:border-neutral-700/50 text-xs">
            <span className="text-neutral-500 dark:text-neutral-400 font-medium text-[11px]">Indent:</span>
            <select
              value={indent}
              onChange={(e) => setIndent(e.target.value as IndentOption)}
              className="bg-transparent text-neutral-800 dark:text-neutral-200 font-semibold focus:outline-none cursor-pointer"
              id="indent-select"
            >
              <option value="2" className="dark:bg-neutral-900">2 Spaces</option>
              <option value="4" className="dark:bg-neutral-900">4 Spaces</option>
              <option value="tab" className="dark:bg-neutral-900">Tabs</option>
            </select>
          </div>
        </div>

        {/* Right Actions: Clipboard, Samples & Files */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Copy Button */}
          <button
            onClick={onCopy}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
              isCopied
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-neutral-200/80 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 border-transparent'
            }`}
            title="Copy formatted JSON to clipboard"
            id="copy-btn"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-neutral-500" />}
            <span>{isCopied ? 'Copied!' : 'Copy'}</span>
          </button>

          {/* Clear Editor */}
          <button
            onClick={onClear}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-neutral-200/80 hover:bg-rose-100 dark:bg-neutral-800 dark:hover:bg-rose-950/50 text-neutral-700 hover:text-rose-600 dark:text-neutral-300 dark:hover:text-rose-400 text-xs font-semibold transition-colors cursor-pointer"
            title="Clear editor"
            id="clear-btn"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>

          <div className="h-4 w-px bg-neutral-300 dark:bg-neutral-700 mx-0.5 hidden sm:block" />

          {/* File Upload Button */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json,.txt,application/json"
            className="hidden"
            id="file-upload-input"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-200/80 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold transition-colors cursor-pointer"
            title="Upload local .json file"
            id="upload-btn"
          >
            <Upload className="w-3.5 h-3.5 text-neutral-500" />
            <span className="hidden sm:inline">Upload</span>
          </button>

          {/* Download JSON Button */}
          <button
            onClick={onDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-200/80 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold transition-colors cursor-pointer"
            title="Download formatted JSON file"
            id="download-btn"
          >
            <Download className="w-3.5 h-3.5 text-neutral-500" />
            <span className="hidden sm:inline">Download</span>
          </button>

          {/* Share Link Button */}
          {onOpenShare && (
            <button
              onClick={onOpenShare}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold transition-colors cursor-pointer"
              title="Share permanent JSON link with global team"
              id="share-link-btn"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          )}

          {/* Convert Format Button */}
          {onOpenConvert && (
            <button
              onClick={onOpenConvert}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-200/80 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold transition-colors cursor-pointer"
              title="Convert JSON to YAML, XML, Base64 or CSV"
              id="convert-btn"
            >
              <FileCode className="w-3.5 h-3.5 text-indigo-500" />
              <span>Convert</span>
            </button>
          )}

          {/* Export CSV Button */}
          {onExportCsv && (
            <button
              onClick={onExportCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              title="Export JSON array as CSV file"
              id="export-csv-btn"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
