import React, { useState, useRef } from 'react';
import { ActiveTab, ThemeMode } from '../types/json';
import { LanguageCode, getTranslation } from '../utils/i18n';
import {
  FileCode2,
  Code2,
  Network,
  GitCompare,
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
  Sun,
  Moon,
  MoreHorizontal,
  MessageSquare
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
  onOpenContact?: () => void;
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
  setTheme,
  effectiveTheme = 'dark',
  activeTab,
  setActiveTab,
  lang,
  isFullscreen = false,
  onToggleFullscreen,
  onFormat,
  onMinify,
  onRepair,
  onCopy,
  onDownload,
  onOpenConvert,
  onOpenContact,
  onExportCsv,
  onFileUpload,
  onClear,
  isCopied = false,
  canBeRepaired = false,
  activeAction = 'format',
}) => {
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
    <header className="border-b border-[#E4DFD5] dark:border-[#2E2E35] bg-[#FFFFFF]/95 dark:bg-[#18181B]/95 backdrop-blur-md sticky top-0 z-40 px-3 sm:px-4 py-1.5 transition-colors">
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
              <div className="w-8 h-8 rounded-xl bg-[#C81E3D] dark:bg-[#E11D48] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                <FileCode2 className="w-4 h-4" />
              </div>
              <span className="font-display font-extrabold text-base tracking-tight text-[#18181B] dark:text-[#FAFAFA]">
                JSON<span className="text-[#C81E3D] dark:text-[#FB7185]">exa</span>
              </span>
            </button>

            {/* Quick Actions: Contact, Theme, Fullscreen & Menu Toggle */}
            <div className="flex items-center gap-1.5 shrink-0">
              {onOpenContact && (
                <button
                  onClick={onOpenContact}
                  className="h-8 px-2.5 rounded-xl border border-[#DDD6CA] dark:border-[#3F3F46] bg-[#FAF8F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] hover:text-[#C81E3D] dark:hover:text-[#FB7185] flex items-center justify-center gap-1 text-xs font-semibold transition-colors cursor-pointer"
                  aria-label="Contact Us"
                  title="Contact Us"
                  id="mobile-header-contact-btn"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#C81E3D] dark:text-[#FB7185]" />
                  <span>Contact</span>
                </button>
              )}

              <button
                onClick={() => {
                  const isCurrentlyDark = effectiveTheme === 'dark';
                  setTheme(isCurrentlyDark ? 'light' : 'dark');
                }}
                className="w-8 h-8 rounded-xl border border-[#DDD6CA] dark:border-[#3F3F46] bg-[#FAF8F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Toggle theme"
              >
                {effectiveTheme === 'dark' ? (
                  <Moon className="w-4 h-4 text-[#FB7185]" />
                ) : (
                  <Sun className="w-4 h-4 text-[#D97706]" />
                )}
              </button>

              {onToggleFullscreen && (
                <button
                  onClick={onToggleFullscreen}
                  className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                    isFullscreen
                      ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white border-[#C81E3D] dark:border-[#E11D48]'
                      : 'border-[#DDD6CA] dark:border-[#3F3F46] bg-[#FAF8F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA]'
                  }`}
                  aria-label="Toggle Fullscreen"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4 text-[#C81E3D] dark:text-[#FB7185]" />}
                </button>
              )}

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                  isMobileMenuOpen
                    ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white border-[#C81E3D] dark:border-[#E11D48] shadow-xs'
                    : 'border-[#DDD6CA] dark:border-[#3F3F46] bg-[#FAF8F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA]'
                }`}
                aria-label="More tools"
                title="More tools"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Row 2: Prominent Mobile View Navigation Tabs */}
          <nav className="grid grid-cols-3 gap-1 bg-[#F3EFE8] dark:bg-[#27272A] p-1 rounded-xl border border-[#E4DFD5] dark:border-[#3F3F46]">
            <button
              onClick={() => {
                setActiveTab('editor');
                const container = document.getElementById('editor-page-container');
                if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'editor'
                  ? 'bg-[#FFFFFF] dark:bg-[#18181B] text-[#C81E3D] dark:text-[#FB7185] shadow-xs font-semibold'
                  : 'text-[#52525B] dark:text-[#A1A1AA]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>{t('editor')}</span>
            </button>

            <button
              onClick={() => setActiveTab('tree')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'tree'
                  ? 'bg-[#FFFFFF] dark:bg-[#18181B] text-[#C81E3D] dark:text-[#FB7185] shadow-xs font-semibold'
                  : 'text-[#52525B] dark:text-[#A1A1AA]'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>{t('treeView')}</span>
            </button>

            <button
              onClick={() => setActiveTab('diff')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'diff'
                  ? 'bg-[#FFFFFF] dark:bg-[#18181B] text-[#C81E3D] dark:text-[#FB7185] shadow-xs font-semibold'
                  : 'text-[#52525B] dark:text-[#A1A1AA]'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>{t('diff')}</span>
            </button>
          </nav>

          {/* Row 3: Touch-Optimized Action Bar with Visible Horizontal Scroll */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mobile-action-scroll">
            <button
              onClick={onFormat}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 shadow-xs min-h-[36px] cursor-pointer transition-colors border ${
                activeAction === 'format'
                  ? 'bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white border-[#C81E3D] dark:border-[#E11D48]'
                  : 'bg-[#FFFFFF] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#DDD6CA] dark:border-[#3F3F46] font-medium'
              }`}
            >
              <AlignLeft className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{t('format')}</span>
            </button>

            <button
              onClick={onMinify}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 min-h-[36px] cursor-pointer transition-colors border ${
                activeAction === 'minify'
                  ? 'bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white border-[#C81E3D] dark:border-[#E11D48] shadow-xs'
                  : 'bg-[#FFFFFF] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#DDD6CA] dark:border-[#3F3F46] font-medium'
              }`}
            >
              <Minimize className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{t('minify')}</span>
            </button>

            <button
              onClick={onRepair}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border shrink-0 min-h-[36px] cursor-pointer transition-colors ${
                activeAction === 'repair'
                  ? 'bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white border-[#C81E3D] dark:border-[#E11D48] shadow-xs'
                  : canBeRepaired
                  ? 'bg-[#D97706] hover:bg-[#B45309] text-white border-[#D97706]'
                  : 'bg-[#FFFFFF] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#DDD6CA] dark:border-[#3F3F46] font-medium'
              }`}
            >
              <Wrench className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{t('fixJson')}</span>
            </button>

            <button
              onClick={onCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#27272A] active:bg-[#F3EFE8] dark:active:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] text-xs font-medium border border-[#DDD6CA] dark:border-[#3F3F46] shrink-0 min-h-[36px] cursor-pointer"
            >
              {isCopied ? (
                <>
                  <Check className="w-4 h-4 text-[#15803D] dark:text-[#34D399] shrink-0" />
                  <span className="text-[#15803D] dark:text-[#34D399] font-semibold whitespace-nowrap">{t('copied')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#52525B] dark:text-[#A1A1AA] shrink-0" />
                  <span className="whitespace-nowrap">{t('copy')}</span>
                </>
              )}
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] text-xs font-medium border border-[#DDD6CA] dark:border-[#3F3F46] shrink-0 min-h-[36px] cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#52525B] dark:text-[#A1A1AA] shrink-0" />
              <span className="whitespace-nowrap">{t('upload')}</span>
            </button>

            <button
              onClick={onDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] text-xs font-medium border border-[#DDD6CA] dark:border-[#3F3F46] shrink-0 min-h-[36px] cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#52525B] dark:text-[#A1A1AA] shrink-0" />
              <span className="whitespace-nowrap">{t('download')}</span>
            </button>

            {onOpenConvert && (
              <button
                onClick={onOpenConvert}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] text-xs font-medium border border-[#DDD6CA] dark:border-[#3F3F46] shrink-0 min-h-[36px] cursor-pointer"
              >
                <FileCode className="w-4 h-4 text-[#C81E3D] dark:text-[#FB7185] shrink-0" />
                <span className="whitespace-nowrap">{t('convert')}</span>
              </button>
            )}

            {onExportCsv && (
              <button
                onClick={onExportCsv}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#15803D] dark:text-[#34D399] border border-[#A7F3D0] dark:border-[#065F46] text-xs font-semibold shrink-0 min-h-[36px] cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#15803D] dark:text-[#34D399] shrink-0" />
                <span className="whitespace-nowrap">CSV</span>
              </button>
            )}

            {onClear && (
              <button
                onClick={onClear}
                className="w-9 h-9 rounded-xl text-[#71717A] dark:text-[#A1A1AA] hover:text-[#C81E3D] dark:hover:text-[#FB7185] border border-[#DDD6CA] dark:border-[#3F3F46] bg-[#FFFFFF] dark:bg-[#27272A] shrink-0 min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
                title="Clear editor text"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>

          {/* Row 4: Secondary Mobile Tools Drawer */}
          {isMobileMenuOpen && (
            <div className="pt-2 border-t border-[#E4DFD5] dark:border-[#2E2E35] grid grid-cols-2 gap-2 text-xs">
              {onOpenConvert && (
                <button
                  onClick={() => {
                    onOpenConvert();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-[#27272A] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] font-medium cursor-pointer"
                >
                  <FileCode className="w-4 h-4 text-[#C81E3D] dark:text-[#FB7185] shrink-0" />
                  <span>Convert Format</span>
                </button>
              )}

              {onExportCsv && (
                <button
                  onClick={() => {
                    onExportCsv();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-[#27272A] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] font-medium cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#15803D] dark:text-[#34D399] shrink-0" />
                  <span>Export CSV</span>
                </button>
              )}

              <button
                onClick={() => {
                  fileInputRef.current?.click();
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-[#27272A] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] font-medium cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#52525B] dark:text-[#A1A1AA] shrink-0" />
                <span>Upload File</span>
              </button>

              <button
                onClick={() => {
                  onDownload();
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-[#27272A] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] font-medium cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#52525B] dark:text-[#A1A1AA] shrink-0" />
                <span>Download File</span>
              </button>

              {onToggleFullscreen && (
                <button
                  onClick={() => {
                    onToggleFullscreen();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-[#27272A] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] font-medium cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4 text-[#C81E3D] dark:text-[#FB7185] shrink-0" />
                  ) : (
                    <Maximize2 className="w-4 h-4 text-[#C81E3D] dark:text-[#FB7185] shrink-0" />
                  )}
                  <span>{isFullscreen ? 'Exit Fullscreen' : 'Full Screen'}</span>
                </button>
              )}

              {onOpenContact && (
                <button
                  onClick={() => {
                    onOpenContact();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-[#27272A] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] font-medium cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-[#C81E3D] dark:text-[#FB7185] shrink-0" />
                  <span>Contact Us</span>
                </button>
              )}

              {onClear && (
                <button
                  onClick={() => {
                    onClear();
                    setIsMobileMenuOpen(false);
                  }}
                  className="col-span-2 flex items-center justify-center gap-2 p-2.5 rounded-xl bg-[#FFF1F2] dark:bg-[#3B0D18] border border-[#FECDD3] dark:border-[#881337] text-[#C81E3D] dark:text-[#FDA4AF] font-medium cursor-pointer"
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
            <div className="w-7.5 h-7.5 rounded-lg bg-[#C81E3D] dark:bg-[#E11D48] text-white flex items-center justify-center font-bold text-base shadow-xs group-hover:scale-105 transition-transform">
              <FileCode2 className="w-4 h-4" />
            </div>
            <span className="font-display font-extrabold text-base tracking-tight text-[#18181B] dark:text-[#FAFAFA]">
              JSON<span className="text-[#C81E3D] dark:text-[#FB7185]">exa</span>
            </span>
          </button>

          {/* Divider */}
          <div className="w-px h-5 bg-[#E4DFD5] dark:bg-[#2E2E35] shrink-0 mx-0.5" />

          {/* 2. Navigation Tabs */}
          <nav className="flex items-center gap-0.5 bg-[#F3EFE8] dark:bg-[#27272A] p-0.5 rounded-lg border border-[#E4DFD5] dark:border-[#3F3F46] shrink-0">
            <button
              onClick={() => {
                setActiveTab('editor');
                const container = document.getElementById('editor-page-container');
                if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex items-center gap-1.5 px-2.5 h-7 rounded-md text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'editor'
                  ? 'bg-[#FFFFFF] dark:bg-[#18181B] text-[#C81E3D] dark:text-[#FB7185] shadow-xs font-semibold'
                  : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]'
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
                  ? 'bg-[#FFFFFF] dark:bg-[#18181B] text-[#C81E3D] dark:text-[#FB7185] shadow-xs font-semibold'
                  : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]'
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
                  ? 'bg-[#FFFFFF] dark:bg-[#18181B] text-[#C81E3D] dark:text-[#FB7185] shadow-xs font-semibold'
                  : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]'
              }`}
              id="nav-diff-btn"
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>{t('diff')}</span>
            </button>
          </nav>

          {/* Divider */}
          <div className="w-px h-5 bg-[#E4DFD5] dark:bg-[#2E2E35] shrink-0 mx-0.5" />

          {/* 3. Core Format & Syntax Tools */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Format Button */}
            <button
              onClick={onFormat}
              className={`flex items-center gap-1.5 px-3 h-7.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                activeAction === 'format'
                  ? 'bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white border-[#C81E3D] dark:border-[#E11D48] shadow-xs'
                  : 'bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] border-[#DDD6CA] dark:border-[#3F3F46] font-medium'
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
              className={`flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                activeAction === 'minify'
                  ? 'bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white border-[#C81E3D] dark:border-[#E11D48] shadow-xs'
                  : 'bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] border-[#DDD6CA] dark:border-[#3F3F46] font-medium'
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
              className={`flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                activeAction === 'repair'
                  ? 'bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white border-[#C81E3D] dark:border-[#E11D48] shadow-xs'
                  : canBeRepaired
                  ? 'bg-[#D97706] hover:bg-[#B45309] text-white border-[#D97706] shadow-xs'
                  : 'bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] border-[#DDD6CA] dark:border-[#3F3F46] font-medium'
              }`}
              title="Auto-repair common JSON syntax errors"
              id="repair-btn"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>{t('fixJson')}</span>
            </button>
          </div>

          {/* Divider */}
          <div className="w-px h-5 bg-[#E4DFD5] dark:bg-[#2E2E35] shrink-0 mx-0.5" />

          {/* 4. Data & File Operations */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Copy Button */}
            <button
              onClick={onCopy}
              className="flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] text-xs font-medium border border-[#DDD6CA] dark:border-[#3F3F46] transition-colors cursor-pointer"
              title="Copy JSON to clipboard"
              id="copy-btn"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
                  <span className="text-[#15803D] dark:text-[#34D399] font-semibold">{t('copied')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#52525B] dark:text-[#A1A1AA]" />
                  <span>{t('copy')}</span>
                </>
              )}
            </button>

            {/* Upload Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] text-xs font-medium border border-[#DDD6CA] dark:border-[#3F3F46] transition-colors cursor-pointer"
              title="Upload JSON file"
              id="upload-file-btn"
            >
              <Upload className="w-3.5 h-3.5 text-[#52525B] dark:text-[#A1A1AA]" />
              <span>{t('upload')}</span>
            </button>

            {/* Download Button */}
            <button
              onClick={onDownload}
              className="flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] text-xs font-medium border border-[#DDD6CA] dark:border-[#3F3F46] transition-colors cursor-pointer"
              title="Download JSON file"
              id="download-btn"
            >
              <Download className="w-3.5 h-3.5 text-[#52525B] dark:text-[#A1A1AA]" />
              <span>{t('download')}</span>
            </button>

            {/* Convert Button */}
            {onOpenConvert && (
              <button
                onClick={onOpenConvert}
                className="flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] text-xs font-medium border border-[#DDD6CA] dark:border-[#3F3F46] transition-colors cursor-pointer"
                title="Convert JSON to YAML, XML, Base64 or CSV"
                id="convert-btn"
              >
                <FileCode className="w-3.5 h-3.5 text-[#C81E3D] dark:text-[#FB7185]" />
                <span>{t('convert')}</span>
              </button>
            )}

            {/* Export CSV Button */}
            {onExportCsv && (
              <button
                onClick={onExportCsv}
                className="flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg bg-[#ECFDF5] dark:bg-[#064E3B]/50 hover:bg-[#D1FAE5] dark:hover:bg-[#065F46]/60 text-[#15803D] dark:text-[#34D399] border border-[#A7F3D0] dark:border-[#065F46] text-xs font-semibold transition-colors cursor-pointer"
                title="Export JSON array to CSV spreadsheet"
                id="export-csv-btn"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
                <span>CSV</span>
              </button>
            )}

            {/* Clear Button */}
            {onClear && (
              <button
                onClick={onClear}
                className="w-7.5 h-7.5 rounded-lg flex items-center justify-center bg-[#FFFFFF] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] hover:text-[#C81E3D] dark:hover:text-[#FB7185] hover:bg-[#FFF1F2] dark:hover:bg-[#3B0D18] border border-[#DDD6CA] dark:border-[#3F3F46] transition-colors cursor-pointer"
                title="Clear editor text"
                id="clear-btn"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 5. Right-Aligned Utilities (pushed to the right with ml-auto) */}
          <div className="ml-auto flex items-center gap-1.5 shrink-0">
            {/* Contact Us Button */}
            {onOpenContact && (
              <button
                onClick={onOpenContact}
                className="flex items-center gap-1.5 px-2.5 h-7.5 rounded-lg bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#FFF1F2] dark:hover:bg-[#3B0D18] text-[#18181B] dark:text-[#FAFAFA] hover:text-[#C81E3D] dark:hover:text-[#FB7185] text-xs font-semibold border border-[#DDD6CA] dark:border-[#3F3F46] hover:border-[#FECDD3] dark:hover:border-[#881337] transition-colors cursor-pointer"
                title="Open Contact Us form"
                id="header-contact-us-btn"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#C81E3D] dark:text-[#FB7185]" />
                <span className="hidden lg:inline whitespace-nowrap">Contact Us</span>
              </button>
            )}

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
                  ? 'bg-[#27272A] hover:bg-[#323238] text-[#FB7185] border-[#3F3F46] shadow-xs'
                  : 'bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#B45309] border-[#FDE68A] shadow-xs'
              }`}
            >
              {effectiveTheme === 'dark' ? (
                <Moon className="w-3.5 h-3.5 text-[#FB7185] fill-[#FB7185]/20" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-[#D97706] fill-[#D97706]/20" />
              )}
            </button>

            {/* Fullscreen Toggle */}
            {onToggleFullscreen && (
              <button
                onClick={onToggleFullscreen}
                title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Full Screen Mode'}
                className={`w-7.5 h-7.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-center text-xs font-semibold ${
                  isFullscreen
                    ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white border-[#C81E3D] dark:border-[#E11D48] shadow-xs'
                    : 'text-[#18181B] dark:text-[#FAFAFA] bg-[#FFFFFF] hover:bg-[#F3EFE8] dark:bg-[#27272A] dark:hover:bg-[#323238] border-[#DDD6CA] dark:border-[#3F3F46]'
                }`}
                id="fullscreen-header-btn"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5 text-[#C81E3D] dark:text-[#FB7185]" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
