import React, { useRef } from 'react';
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
  FileSpreadsheet,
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
    <div className="bg-[#F3EFE8] dark:bg-[#222226] border-b border-[#E4DFD5] dark:border-[#323238] px-4 py-2 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left Actions: Format, Minify, Repair & Indent */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Format / Beautify */}
          <button
            onClick={onFormat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C81E3D]"
            title="Format & Beautify JSON (Cmd + Enter)"
            id="format-btn"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Format</span>
            <span className="hidden sm:inline text-[10px] bg-[#9F1239] px-1 py-0.2 rounded font-mono font-normal">
              ⌘↵
            </span>
          </button>

          {/* Minify */}
          <button
            onClick={onMinify}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#FAF8F5] dark:bg-[#27272A] dark:hover:bg-[#323238] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-xs font-semibold transition-colors cursor-pointer"
            title="Minify & Compress JSON"
            id="minify-btn"
          >
            <Minimize2 className="w-3.5 h-3.5 text-[#52525B] dark:text-[#A1A1AA]" />
            <span>Minify</span>
          </button>

          {/* Fix / Auto-Repair JSON */}
          <button
            onClick={onRepair}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              canBeRepaired
                ? 'bg-[#D97706] hover:bg-[#B45309] text-white border-[#D97706] shadow-xs'
                : 'bg-[#FFFFFF] hover:bg-[#FAF8F5] dark:bg-[#27272A] dark:hover:bg-[#323238] border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA]'
            }`}
            title="Fix single quotes, trailing commas, comments & unquoted keys"
            id="repair-btn"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Fix JSON</span>
          </button>

          <div className="h-4 w-px bg-[#DDD6CA] dark:bg-[#3F3F46] mx-0.5 hidden sm:block" />

          {/* Indent Selector */}
          <div className="flex items-center gap-1 bg-[#FFFFFF] dark:bg-[#27272A] px-2 py-1 rounded-lg border border-[#DDD6CA] dark:border-[#3F3F46] text-xs">
            <span className="text-[#71717A] dark:text-[#A1A1AA] font-medium text-[11px]">Indent:</span>
            <select
              value={indent}
              onChange={(e) => setIndent(e.target.value as IndentOption)}
              className="bg-transparent text-[#18181B] dark:text-[#FAFAFA] font-semibold focus:outline-none cursor-pointer"
              id="indent-select"
            >
              <option value="2" className="dark:bg-[#18181B]">2 Spaces</option>
              <option value="4" className="dark:bg-[#18181B]">4 Spaces</option>
              <option value="tab" className="dark:bg-[#18181B]">Tabs</option>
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
                ? 'bg-[#ECFDF5] text-[#15803D] border-[#A7F3D0] dark:bg-[#064E3B]/50 dark:text-[#34D399] dark:border-[#065F46]'
                : 'bg-[#FFFFFF] hover:bg-[#FAF8F5] dark:bg-[#27272A] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] border-[#DDD6CA] dark:border-[#3F3F46]'
            }`}
            title="Copy formatted JSON to clipboard"
            id="copy-btn"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" /> : <Copy className="w-3.5 h-3.5 text-[#52525B] dark:text-[#A1A1AA]" />}
            <span>{isCopied ? 'Copied!' : 'Copy'}</span>
          </button>

          {/* Clear Editor */}
          <button
            onClick={onClear}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#FFF1F2] dark:bg-[#27272A] dark:hover:bg-[#3B0D18] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#52525B] hover:text-[#C81E3D] dark:text-[#A1A1AA] dark:hover:text-[#FB7185] text-xs font-semibold transition-colors cursor-pointer"
            title="Clear editor"
            id="clear-btn"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>

          <div className="h-4 w-px bg-[#DDD6CA] dark:bg-[#3F3F46] mx-0.5 hidden sm:block" />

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
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#FAF8F5] dark:bg-[#27272A] dark:hover:bg-[#323238] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-xs font-semibold transition-colors cursor-pointer"
            title="Upload local .json file"
            id="upload-btn"
          >
            <Upload className="w-3.5 h-3.5 text-[#52525B] dark:text-[#A1A1AA]" />
            <span className="hidden sm:inline">Upload</span>
          </button>

          {/* Download JSON Button */}
          <button
            onClick={onDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#FAF8F5] dark:bg-[#27272A] dark:hover:bg-[#323238] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-xs font-semibold transition-colors cursor-pointer"
            title="Download formatted JSON file"
            id="download-btn"
          >
            <Download className="w-3.5 h-3.5 text-[#52525B] dark:text-[#A1A1AA]" />
            <span className="hidden sm:inline">Download</span>
          </button>

          {/* Share Link Button */}
          {onOpenShare && (
            <button
              onClick={onOpenShare}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFF1F2] hover:bg-[#FFE4E6] dark:bg-[#3B0D18] dark:hover:bg-[#4C0519] text-[#C81E3D] dark:text-[#FB7185] border border-[#FECDD3] dark:border-[#881337] text-xs font-semibold transition-colors cursor-pointer"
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
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#FAF8F5] dark:bg-[#27272A] dark:hover:bg-[#323238] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-xs font-semibold transition-colors cursor-pointer"
              title="Convert JSON to YAML, XML, Base64 or CSV"
              id="convert-btn"
            >
              <FileCode className="w-3.5 h-3.5 text-[#C81E3D] dark:text-[#FB7185]" />
              <span>Convert</span>
            </button>
          )}

          {/* Export CSV Button */}
          {onExportCsv && (
            <button
              onClick={onExportCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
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
