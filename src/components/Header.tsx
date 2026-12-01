import React, { useState, useRef } from 'react';
import { ActiveTab, IndentOption, ThemeMode } from '../types/json';
import { LanguageCode, getTranslation } from '../utils/i18n';
import { 
  Lock, 
  HelpCircle, 
  FileCode2,
  Code2,
  Network,
  Search,
  GitCompare,
  BarChart2,
  ShieldCheck,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Maximize2,
  Minimize2,
  AlignLeft,
  Minimize,
  Wrench,
  Copy,
  Check,
  Upload,
  Download,
  FileCode,
  FileSpreadsheet,
  Trash2,
  ChevronDown,
  Sparkles,
  Sun,
  Moon,
  Laptop,
  MoreHorizontal
} from 'lucide-react';

interface HeaderProps {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  effectiveTheme?: 'dark' | 'light';
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  isValid?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;

  // Integrated Toolbar Action Props
  onFormat: () => void;
  onMinify: () => void;
  onRepair: () => void;
  onCopy: () => void;
  onDownload: () => void;
  onOpenConvert?: () => void;
  onOpenShare?: () => void;
  onExportCsv?: () => void;
  onFileUpload: (file: File) => void;
  onLoadSample?: (content: string) => void;
  onClear?: () => void;
  isCopied?: boolean;
  canBeRepaired?: boolean;
  displayMode?: 'standard' | 'compact';
  activeAction?: 'format' | 'minify' | 'repair';
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  setTheme,
  effectiveTheme = 'dark',
  activeTab,
  setActiveTab,
  lang,
  setLang,
  isValid = true,
  isFullscreen = false,
  onToggleFullscreen,
  onFormat,
  onMinify,
  onRepair,
  onCopy,
  onDownload,
  onOpenConvert,
  onOpenShare,
  onExportCsv,
  onFileUpload,
  onLoadSample,
  onClear,
  isCopied = false,
  canBeRepaired = false,
  displayMode = 'standard',
  activeAction = 'format',
}) => {
  const [isSamplesOpen, setIsSamplesOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = (key: string) => getTranslation(lang, key);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
      e.target.value = '';
    }
  };

  return (
    <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md sticky top-0 z-40 px-3 sm:px-4 py-1.5 transition-colors">
      <div className="w-full">
        {/* Hidden File Input for Mobile & Desktop */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".json,.txt,.application/json"
          className="hidden"
        />

        {/* MOBILE VIEW (Screens < md) */}
        <div className="flex flex-col md:hidden gap-2.5 py-1">
          {/* Row 1: Brand Logo & Utilities (Theme, Fullscreen, More) */}
          <div className="flex items-center justify-between gap-2">
            {/* Brand Logo */}
            <button 
              onClick={() => {
                setActiveTab('editor');
                const container = document.getElementById('editor-page-container');
                if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2 focus:outline-none cursor-pointer shrink-0"
            >
              <div className="w-8 h-8 rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                <FileCode2 className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-base tracking-tight text-neutral-900 dark:text-neutral-100">
                JSON<span className="text-indigo-600 dark:text-indigo-400">exa</span>
              </span>
            </button>

            {/* Quick Actions: Theme, Fullscreen & Menu Toggle */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => {
                  const isCurrentlyDark = effectiveTheme === 'dark';
                  setTheme(isCurrentlyDark ? 'light' : 'dark');
                }}
                className="w-8 h-8 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Toggle theme"
              >
                {effectiveTheme === 'dark' ? (
                  <Moon className="w-4 h-4 text-indigo-400" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-600" />
                )}
              </button>

              {onToggleFullscreen && (
                <button
                  onClick={onToggleFullscreen}
                  className="w-8 h-8 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Toggle Fullscreen"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              )}

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                  isMobileMenuOpen
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'border-neutral-200 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                }`}
                aria-label="More tools"
                title="More tools"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Row 2: Prominent Mobile View Navigation Tabs */}
          <nav className="grid grid-cols-3 gap-1 bg-neutral-100 dark:bg-neutral-800/90 p-1 rounded-xl border border-neutral-200/80 dark:border-neutral-700/80">
            <button
              onClick={() => {
                setActiveTab('editor');
                const container = document.getElementById('editor-page-container');
                if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'editor'
                  ? 'bg-white dark:bg-neutral-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>{t('editor')}</span>
            </button>

            <button
              onClick={() => setActiveTab('tree')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'tree'
                  ? 'bg-white dark:bg-neutral-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>{t('treeView')}</span>
            </button>

            <button
              onClick={() => setActiveTab('diff')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'diff'
                  ? 'bg-white dark:bg-neutral-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>{t('diff')}</span>
            </button>
          </nav>

          {/* Row 3: Touch-Optimized Action Bar with Horizontal Scroll */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1">
            <button
              onClick={onFormat}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 shadow-xs min-h-[36px] cursor-pointer transition-colors ${
                activeAction === 'format'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 font-medium'
              }`}
            >
              <AlignLeft className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{t('format')}</span>
            </button>

            <button
              onClick={onMinify}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 min-h-[36px] cursor-pointer transition-colors ${
                activeAction === 'minify'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 font-medium'
              }`}
            >
              <Minimize className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{t('minify')}</span>
            </button>

            <button
              onClick={onRepair}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border shrink-0 min-h-[36px] cursor-pointer transition-colors ${
                activeAction === 'repair'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : canBeRepaired
                  ? 'bg-amber-500 text-white border-amber-600 animate-pulse'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700 font-medium'
              }`}
            >
              <Wrench className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{t('fixJson')}</span>
            </button>

            <button
              onClick={onCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 active:bg-neutral-200 dark:active:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-medium border border-neutral-200 dark:border-neutral-700 shrink-0 min-h-[36px] cursor-pointer"
            >
              {isCopied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold whitespace-nowrap">{t('copied')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-neutral-500 shrink-0" />
                  <span className="whitespace-nowrap">{t('copy')}</span>
                </>
              )}
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs font-medium border border-neutral-200 dark:border-neutral-700 shrink-0 min-h-[36px] cursor-pointer"
            >
              <Upload className="w-4 h-4 text-neutral-500 shrink-0" />
              <span className="whitespace-nowrap">{t('upload')}</span>
            </button>

            <button
              onClick={onDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs font-medium border border-neutral-200 dark:border-neutral-700 shrink-0 min-h-[36px] cursor-pointer"
            >
              <Download className="w-4 h-4 text-neutral-500 shrink-0" />
              <span className="whitespace-nowrap">{t('download')}</span>
            </button>

            {onOpenConvert && (
              <button
                onClick={onOpenConvert}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs font-medium border border-neutral-200 dark:border-neutral-700 shrink-0 min-h-[36px] cursor-pointer"
              >
                <FileCode className="w-4 h-4 text-indigo-500 shrink-0" />
                <span className="whitespace-nowrap">{t('convert')}</span>
              </button>
            )}

            {onExportCsv && (
              <button
                onClick={onExportCsv}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-medium shrink-0 min-h-[36px] cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="whitespace-nowrap">CSV</span>
              </button>
            )}

            {onClear && (
              <button
                onClick={onClear}
                className="w-9 h-9 rounded-xl text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 border border-neutral-200 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-800 shrink-0 min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
                title="Clear editor text"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>

          {/* Row 4: Secondary Mobile Tools Drawer */}
          {isMobileMenuOpen && (
            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-2 gap-2 text-xs animate-in fade-in duration-150">
              {onOpenConvert && (
                <button
                  onClick={() => {
                    onOpenConvert();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/70 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 font-medium cursor-pointer"
                >
                  <FileCode className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>Convert Format</span>
                </button>
              )}

              {onExportCsv && (
                <button
                  onClick={() => {
                    onExportCsv();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/70 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 font-medium cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Export CSV</span>
                </button>
              )}

              <button
                onClick={() => {
                  fileInputRef.current?.click();
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/70 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 font-medium cursor-pointer"
              >
                <Upload className="w-4 h-4 text-neutral-500 shrink-0" />
                <span>Upload File</span>
              </button>

              <button
                onClick={() => {
                  onDownload();
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/70 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 font-medium cursor-pointer"
              >
                <Download className="w-4 h-4 text-neutral-500 shrink-0" />
                <span>Download File</span>
              </button>

              {onToggleFullscreen && (
                <button
                  onClick={() => {
                    onToggleFullscreen();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/70 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 font-medium cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4 text-indigo-500 shrink-0" />
                  ) : (
                    <Maximize2 className="w-4 h-4 text-indigo-500 shrink-0" />
                  )}
                  <span>{isFullscreen ? 'Exit Fullscreen' : 'Full Screen'}</span>
                </button>
              )}

              {onClear && (
                <button
                  onClick={() => {
                    onClear();
                    setIsMobileMenuOpen(false);
                  }}
                  className="col-span-2 flex items-center justify-center gap-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 font-medium cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span>Clear All Content</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* DESKTOP VIEW (Screens >= md): SINGLE STREAMLINED ROW */}
        <div className="hidden md:flex flex-nowrap overflow-x-auto items-center gap-1.5 w-full py-0.5 scrollbar-hide">
          {/* 1. Brand Logo */}
          <button 
            onClick={() => {
              setActiveTab('editor');
              const container = document.getElementById('editor-page-container');
              if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 text-left group focus:outline-none cursor-pointer shrink-0 mr-1"
          >
            <div className="w-7.5 h-7.5 rounded-lg bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center font-bold text-base shadow-xs group-hover:scale-105 transition-transform">
              <FileCode2 className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-base tracking-tight text-neutral-900 dark:text-neutral-100">
              JSON<span className="text-indigo-600 dark:text-indigo-400">exa</span>
            </span>
          </button>

          {/* Divider */}
          <div className="w-px h-5 bg-neutral-200 dark:bg-neutral-800 shrink-0 mx-0.5" />

          {/* 2. Navigation Tabs */}
          <nav className="flex items-center gap-0.5 bg-neutral-100 dark:bg-neutral-800/90 p-0.5 rounded-lg border border-neutral-200/80 dark:border-neutral-700/80 shrink-0">
            <button
              onClick={() => {
                setActiveTab('editor');
                const container = document.getElementById('editor-page-container');
                if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex items-center gap-1.5 px-2.5 h-7 rounded-md text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'editor'
                  ? 'bg-white dark:bg-neutral-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
              id="nav-editor-btn"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>{t('editor')}</span>
            </button>

            <button
              onClick={() => setActiveTab('tree')}
              className={`flex items-center gap-1.5 px-2.5 h-7 rounded-md text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'tree'
                  ? 'bg-white dark:bg-neutral-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
              id="nav-tree-btn"
            >
              <Network className="w-3.5 h-3.5" />
              <span>{t('treeView')}</span>
            </button>

            <button
              onClick={() => setActiveTab('diff')}
              className={`flex items-center gap-1.5 px-2.5 h-7 rounded-md text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'diff'
                  ? 'bg-white dark:bg-neutral-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
              id="nav-diff-btn"
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>{t('diff')}</span>
            </button>
          </nav>

          {/* Divider */}
          <div className="w-px h-5 bg-neutral-200 dark:bg-neutral-800 shrink-0 mx-0.5" />

          {/* 3. Core Format & Syntax Tools */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Format Button */}
            <button
              onClick={onFormat}
              className={`flex items-center gap-1.5 px-3 h-7.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs ${
                activeAction === 'format'
                  ? 'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white'
                  : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 font-medium'
              }`}
              title="Format JSON with indent (Ctrl+Enter)"
              id="format-btn"
            >
              <AlignLeft className="w-3.5 h-3.5" />
              <span>{t('format')}</span>
            </button>

            {/* Minify Button */}
            <button
              onClick={onMinify}
              className={`flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeAction === 'minify'
                  ? 'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 font-medium'
              }`}
              title="Minify JSON"
              id="minify-btn"
            >
              <Minimize className="w-3.5 h-3.5" />
              <span>{t('minify')}</span>
            </button>

            {/* Auto Fix Repair Button */}
            <button
              onClick={onRepair}
              className={`flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                activeAction === 'repair'
                  ? 'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : canBeRepaired
                  ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600 shadow-xs animate-pulse'
                  : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700 font-medium'
              }`}
              title="Auto-repair common JSON syntax errors"
              id="repair-btn"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>{t('fixJson')}</span>
            </button>
          </div>

          {/* Divider */}
          <div className="w-px h-5 bg-neutral-200 dark:bg-neutral-800 shrink-0 mx-0.5" />

          {/* 4. Data & File Operations */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Copy Button */}
            <button
              onClick={onCopy}
              className="flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-medium border border-neutral-200 dark:border-neutral-700 transition-colors cursor-pointer"
              title="Copy JSON to clipboard"
              id="copy-btn"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{t('copied')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-neutral-500" />
                  <span>{t('copy')}</span>
                </>
              )}
            </button>

            {/* Upload Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-medium border border-neutral-200 dark:border-neutral-700 transition-colors cursor-pointer"
              title="Upload JSON file"
              id="upload-file-btn"
            >
              <Upload className="w-3.5 h-3.5 text-neutral-500" />
              <span>{t('upload')}</span>
            </button>

            {/* Download Button */}
            <button
              onClick={onDownload}
              className="flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-medium border border-neutral-200 dark:border-neutral-700 transition-colors cursor-pointer"
              title="Download JSON file"
              id="download-btn"
            >
              <Download className="w-3.5 h-3.5 text-neutral-500" />
              <span>{t('download')}</span>
            </button>

            {/* Convert Button */}
            {onOpenConvert && (
              <button
                onClick={onOpenConvert}
                className="flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-medium border border-neutral-200 dark:border-neutral-700 transition-colors cursor-pointer"
                title="Convert JSON to YAML, XML, Base64 or CSV"
                id="convert-btn"
              >
                <FileCode className="w-3.5 h-3.5 text-indigo-500" />
                <span>{t('convert')}</span>
              </button>
            )}

            {/* Export CSV Button */}
            {onExportCsv && (
              <button
                onClick={onExportCsv}
                className="flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80 text-xs font-medium transition-colors cursor-pointer"
                title="Export JSON array to CSV spreadsheet"
                id="export-csv-btn"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>CSV</span>
              </button>
            )}

            {/* Clear Button */}
            {onClear && (
              <button
                onClick={onClear}
                className="w-7.5 h-7.5 rounded-lg flex items-center justify-center text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-neutral-200/60 dark:border-neutral-700/60 transition-colors cursor-pointer"
                title="Clear editor text"
                id="clear-btn"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 5. Right-Aligned Utilities (pushed to the right with ml-auto) */}
          <div className="ml-auto flex items-center gap-1.5 shrink-0">
            {/* Theme Toggle Button */}
            <button
              id="dark-mode-toggle"
              onClick={() => {
                const isCurrentlyDark = effectiveTheme === 'dark';
                const nextTheme = isCurrentlyDark ? 'light' : 'dark';
                setTheme(nextTheme);
              }}
              title={
                effectiveTheme === 'dark'
                  ? 'Switch to Light Mode'
                  : 'Switch to Dark Mode'
              }
              aria-label={
                effectiveTheme === 'dark'
                  ? 'Switch to Light Mode'
                  : 'Switch to Dark Mode'
              }
              data-theme={effectiveTheme}
              className={`w-7.5 h-7.5 rounded-lg border transition-all cursor-pointer flex items-center justify-center text-xs font-semibold select-none ${
                effectiveTheme === 'dark'
                  ? 'bg-neutral-800 hover:bg-neutral-700 text-indigo-300 border-neutral-700 shadow-xs'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200 shadow-xs'
              }`}
            >
              {effectiveTheme === 'dark' ? (
                <Moon className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400/20" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-600 fill-amber-500/20" />
              )}
            </button>

            {/* Fullscreen Toggle */}
            {onToggleFullscreen && (
              <button
                onClick={onToggleFullscreen}
                title={isFullscreen ? "Exit Fullscreen (Esc)" : "Full Screen Mode"}
                className={`w-7.5 h-7.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-center text-xs font-semibold ${
                  isFullscreen
                    ? 'bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 shadow-xs'
                    : 'text-neutral-700 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-neutral-100 bg-neutral-100 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700'
                }`}
                id="fullscreen-header-btn"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

