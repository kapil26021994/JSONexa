import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ActiveTab, IndentOption, ValidationResult } from './types/json';
import { LanguageCode } from './utils/i18n';
import { validateJson, formatJson, minifyJson, repairJsonText } from './utils/jsonParser';
import { jsonToCsv } from './utils/csvConverter';
import { useJsonWorker } from './hooks/useJsonWorker';
import { useTheme } from './hooks/useTheme';

import { Header } from './components/Header';
import { JsonEditor } from './components/JsonEditor';
import { Documentation } from './components/Documentation';
import { JsonTreeView } from './components/JsonTreeView';
import { JsonDiffView } from './components/JsonDiffView';
import { StatusBar } from './components/StatusBar';
import { Footer } from './components/Footer';
import { AboutPage } from './components/pages/AboutPage';
import { PrivacyPage } from './components/pages/PrivacyPage';
import { TermsPage } from './components/pages/TermsPage';
import { ContactPage } from './components/pages/ContactPage';
import { ShareModal } from './components/ShareModal';
import { ConvertModal } from './components/ConvertModal';
import {
  PageRoute,
  PAGE_PATHS,
  ROUTE_METADATA,
  resolveRouteFromPathname,
} from './types/routes';

export default function App() {
  const { theme, setTheme, effectiveTheme, toggleTheme } = useTheme();
  const { format, minify } = useJsonWorker();

  // Global Language i18n state
  const [lang, setLang] = useState<LanguageCode>('en');

  // Navigation & Page Route State
  const [activeRoute, setActiveRoute] = useState<PageRoute>(() =>
    resolveRouteFromPathname(window.location.pathname)
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('editor');
  const [indent, setIndent] = useState<IndentOption>('2');

  // Modal States
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isConvertOpen, setIsConvertOpen] = useState(false);

  // Core JSON Text State - starts empty without default sample data
  const [jsonText, setJsonText] = useState<string>('');

  const navigateTo = useCallback((route: PageRoute) => {
    const targetPath = PAGE_PATHS[route];
    const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
    if (currentPath !== targetPath) {
      window.history.pushState({ route }, '', targetPath);
    }
    setActiveRoute(route);
  }, []);

  const handleSelectWorkspaceTab = useCallback(
    (tab: ActiveTab) => {
      setActiveTab(tab);
      if (activeRoute !== 'workspace') {
        navigateTo('workspace');
      }
    },
    [activeRoute, navigateTo]
  );

  // Listen for browser Back/Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setActiveRoute(resolveRouteFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync page title, description, canonical & OpenGraph URLs dynamically for active route
  useEffect(() => {
    const meta = ROUTE_METADATA[activeRoute];
    document.title = meta.title;

    const currentUrl = window.location.origin + window.location.pathname;
    const canonical = document.querySelector('link[rel="canonical"]');
    const metaDesc = document.querySelector('meta[name="description"]');
    const metaTitle = document.querySelector('meta[name="title"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDesc = document.querySelector('meta[property="og:description"]');
    const twitterUrl = document.querySelector('meta[name="twitter:url"]');
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    const twitterDesc = document.querySelector('meta[name="twitter:description"]');

    if (canonical) canonical.setAttribute('href', currentUrl);
    if (metaDesc) metaDesc.setAttribute('content', meta.description);
    if (metaTitle) metaTitle.setAttribute('content', meta.title);
    if (ogUrl) ogUrl.setAttribute('content', currentUrl);
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    if (ogDesc) ogDesc.setAttribute('content', meta.description);
    if (twitterUrl) twitterUrl.setAttribute('content', currentUrl);
    if (twitterTitle) twitterTitle.setAttribute('content', meta.title);
    if (twitterDesc) twitterDesc.setAttribute('content', meta.description);
  }, [activeRoute]);

  // Automatically parse encoded JSON from URL hash if shared via permalink
  useEffect(() => {
    if (window.location.hash.startsWith('#json=')) {
      try {
        const rawB64 = window.location.hash.replace('#json=', '');
        const decoded = decodeURIComponent(escape(atob(rawB64)));
        if (decoded) {
          setJsonText(decoded);
        }
      } catch (err) {
        console.error('Failed to parse URL hash JSON:', err);
      }
    }
  }, []);

  // Action Feedback States
  const [isCopied, setIsCopied] = useState(false);
  const [isTestsOpen, setIsTestsOpen] = useState(false);
  const [executionTimeMs, setExecutionTimeMs] = useState(0.5);
  const [displayMode, setDisplayMode] = useState<'standard' | 'compact'>('standard');
  const [activeAction, setActiveAction] = useState<'format' | 'minify' | 'repair'>('format');
  const [jumpToErrorTrigger, setJumpToErrorTrigger] = useState(0);

  // Compute validation result and execution speed
  const validationResult: ValidationResult = useMemo(() => {
    const start = performance.now();
    const res = validateJson(jsonText);
    const end = performance.now();
    setExecutionTimeMs(end - start);
    return res;
  }, [jsonText]);

  // Compute parsed JSON object safely
  const parsedData = useMemo(() => {
    if (!validationResult.isValid) return null;
    try {
      return JSON.parse(jsonText);
    } catch {
      return null;
    }
  }, [jsonText, validationResult.isValid]);

  // Actions
  const handleFormat = useCallback(async () => {
    const start = performance.now();
    const res = await format(jsonText, indent);
    setJsonText(res.formattedText);
    setExecutionTimeMs(performance.now() - start);
    setDisplayMode('standard');
    setActiveAction('format');
    handleSelectWorkspaceTab('editor');
  }, [jsonText, indent, format, handleSelectWorkspaceTab]);

  const handleMinify = useCallback(async () => {
    const start = performance.now();
    const res = await minify(jsonText);
    setJsonText(res.minifiedText);
    setExecutionTimeMs(performance.now() - start);
    setDisplayMode('compact');
    setActiveAction('minify');
    handleSelectWorkspaceTab('editor');
  }, [jsonText, minify, handleSelectWorkspaceTab]);

  const handleToggleDisplayMode = useCallback(() => {
    if (!validationResult.isValid || parsedData === null) return;
    const nextMode = displayMode === 'standard' ? 'compact' : 'standard';
    setDisplayMode(nextMode);
    setActiveAction(nextMode === 'compact' ? 'minify' : 'format');
    const space = indent === '2' ? 2 : indent === '4' ? 4 : '\t';
    const newText = nextMode === 'compact' ? JSON.stringify(parsedData) : JSON.stringify(parsedData, null, space);
    setJsonText(newText);
    handleSelectWorkspaceTab('editor');
  }, [displayMode, validationResult.isValid, parsedData, indent, handleSelectWorkspaceTab]);

  const handleRepair = useCallback(() => {
    if (!jsonText.trim()) return;
    const start = performance.now();
    const cleaned = repairJsonText(jsonText);
    const formatted = formatJson(cleaned, indent);
    if (!formatted.error) {
      setJsonText(formatted.formattedText);
      setActiveAction('repair');
    } else if (cleaned && cleaned !== jsonText) {
      setJsonText(cleaned);
      setJumpToErrorTrigger((n) => n + 1);
    } else {
      setJumpToErrorTrigger((n) => n + 1);
    }
    setExecutionTimeMs(performance.now() - start);
    setDisplayMode('standard');
    handleSelectWorkspaceTab('editor');
  }, [jsonText, indent, handleSelectWorkspaceTab]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(jsonText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }, [jsonText]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formatted-jsonexa.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [jsonText]);

  const handleExportCsv = useCallback(() => {
    if (!validationResult.isValid || !parsedData) {
      alert('Please fix JSON syntax errors before exporting as CSV.');
      return;
    }

    const result = jsonToCsv(parsedData);
    if (!result.success || !result.csv) {
      alert(result.error || 'Failed to convert JSON data to CSV format.');
      return;
    }

    const blob = new Blob([result.csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jsonexa-export.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [parsedData, validationResult.isValid]);

  const handlePrint = useCallback(() => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      window.print();
      return;
    }

    const title = 'JSON Documentation - JSONexa';
    const content = jsonText || '{}';

    printWindow.document.write(`<!DOCTYPE html>
<html>
  <head>
    <title>${title}</title>
    <style>
      @media print {
        @page { margin: 1.5cm; }
      }
      body {
        font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        padding: 2rem;
        color: #18181B;
        background: #FAF8F5;
      }
      .header {
        border-bottom: 2px solid #E4DFD5;
        padding-bottom: 0.75rem;
        margin-bottom: 1.5rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .title { font-size: 1.25rem; font-weight: 700; color: #C81E3D; font-family: "Bricolage Grotesque", sans-serif; }
      .meta { font-size: 0.75rem; color: #52525B; font-family: "DM Sans", sans-serif; }
      pre {
        white-space: pre-wrap;
        word-break: break-all;
        font-size: 0.875rem;
        line-height: 1.6;
        background: #FFFFFF;
        padding: 1.25rem;
        border-radius: 0.5rem;
        border: 1px solid #E4DFD5;
      }
    </style>
  </head>
  <body>
    <div class="header">
      <div class="title">JSONexa — Formatted JSON Document</div>
      <div class="meta">Printed: ${new Date().toLocaleString()}</div>
    </div>
    <pre><code>${content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>
    <script>
      setTimeout(() => {
        window.print();
        window.close();
      }, 300);
    </script>
  </body>
</html>`);
    printWindow.document.close();
  }, [jsonText]);

  const handleFileUpload = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      if (typeof content === 'string') {
        setJsonText(content);
      }
    };
    reader.readAsText(file);
  }, []);

  const handleClear = useCallback(() => {
    setJsonText('');
  }, []);

  // Fullscreen State & Management
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleToggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } else {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const code = e.code;
      const isDevToolsShortcut =
        e.key === 'F12' ||
        code === 'F12' ||
        ((e.ctrlKey || e.metaKey) &&
          e.shiftKey &&
          (['i', 'j', 'c', 'k', 'e'].includes(key) ||
            ['KeyI', 'KeyJ', 'KeyC', 'KeyK', 'KeyE'].includes(code))) ||
        (e.metaKey &&
          e.altKey &&
          (['i', 'j', 'c', 'u'].includes(key) ||
            ['KeyI', 'KeyJ', 'KeyC', 'KeyU'].includes(code))) ||
        ((e.ctrlKey || e.metaKey) &&
          !e.shiftKey &&
          !e.altKey &&
          (key === 'u' || code === 'KeyU'));

      if (isDevToolsShortcut) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      if (e.key === 'F11') {
        e.preventDefault();
        handleToggleFullscreen();
      }
    };
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const isMobileInput =
        window.innerWidth < 768 &&
        target !== null &&
        (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT');
      if (isMobileInput) return;

      e.preventDefault();
      e.stopPropagation();
    };

    const handleFocusOut = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'TEXTAREA' ||
          target.tagName === 'INPUT' ||
          target.tagName === 'SELECT')
      ) {
        window.scrollTo({ top: 0, left: 0 });
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('contextmenu', handleContextMenu, true);
    window.addEventListener('focusout', handleFocusOut);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('contextmenu', handleContextMenu, true);
      window.removeEventListener('focusout', handleFocusOut);
    };
  }, [handleToggleFullscreen]);

  return (
    <div className={`flex flex-col bg-[#FAF8F5] dark:bg-[#121214] text-[#18181B] dark:text-[#FAFAFA] font-sans antialiased ${isFullscreen ? 'fixed inset-0 z-50 h-dvh w-screen overflow-hidden' : 'h-dvh w-screen overflow-hidden'}`}>
      {/* Single Consolidated Header containing Brand Navigation, Languages & Action Controls */}
      <Header
        theme={theme}
        setTheme={setTheme}
        effectiveTheme={effectiveTheme}
        activeTab={activeTab}
        setActiveTab={handleSelectWorkspaceTab}
        lang={lang}
        setLang={setLang}
        isValid={validationResult.isValid}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        onFormat={handleFormat}
        onMinify={handleMinify}
        onRepair={handleRepair}
        onCopy={handleCopy}
        onDownload={handleDownload}
        onOpenConvert={() => setIsConvertOpen(true)}
        onOpenShare={() => setIsShareOpen(true)}
        onExportCsv={handleExportCsv}
        onFileUpload={(file) => {
          handleFileUpload(file);
          if (activeRoute !== 'workspace') navigateTo('workspace');
        }}
        onClear={() => {
          handleClear();
          if (activeRoute !== 'workspace') navigateTo('workspace');
        }}
        displayMode={displayMode}
        activeAction={activeAction}
        isCopied={isCopied}
        canBeRepaired={validationResult.canBeRepaired}
        isWorkspaceView={activeRoute === 'workspace'}
      />

      {/* Main Workspace / Separated Page Body */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {activeRoute === 'workspace' ? (
          <main className="flex-1 relative min-h-0 overflow-hidden">
            {activeTab === 'editor' && (
              <div
                className="h-full w-full overflow-y-auto flex flex-col scroll-smooth"
                id="editor-page-container"
              >
                {/* 1st Page JSON Editor Canvas */}
                <div className={`${isFullscreen ? 'h-full flex-1' : 'h-[54dvh] min-h-[260px] md:h-[calc(100%-2.25rem)] md:min-h-[340px]'} shrink-0 relative z-30 transition-all duration-200`}>
                  <JsonEditor
                    value={jsonText}
                    onChange={setJsonText}
                    validationResult={validationResult}
                    theme={effectiveTheme}
                    onFormat={handleFormat}
                    onRepair={handleRepair}
                    onFileUpload={handleFileUpload}
                    jumpToErrorTrigger={jumpToErrorTrigger}
                  />
                </div>

                {/* Bottom Diagnostics Status Bar (Now directly below JSON Editor canvas) */}
                <StatusBar
                  validationResult={validationResult}
                  byteSize={jsonText.length}
                  nodeCount={parsedData && typeof parsedData === 'object' ? Object.keys(parsedData).length : 0}
                  executionTimeMs={executionTimeMs}
                  displayMode={displayMode}
                  onToggleDisplayMode={handleToggleDisplayMode}
                  isValid={validationResult.isValid}
                  onJumpToError={() => setJumpToErrorTrigger((n) => n + 1)}
                />

                {!isFullscreen && (
                  <div className="shrink-0 bg-[#FAF8F5] dark:bg-[#121214]">
                    <Documentation />
                  </div>
                )}
              </div>
            )}

            {activeTab === 'tree' && (
              <JsonTreeView data={parsedData} rawText={jsonText} />
            )}

            {activeTab === 'diff' && (
              <JsonDiffView leftText={jsonText} onLeftTextChange={setJsonText} />
            )}
          </main>
        ) : (
          <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {activeRoute === 'about' && <AboutPage onNavigate={navigateTo} />}
            {activeRoute === 'privacy' && <PrivacyPage onNavigate={navigateTo} />}
            {activeRoute === 'terms' && <TermsPage onNavigate={navigateTo} />}
            {activeRoute === 'contact' && <ContactPage />}
          </main>
        )}

        {!isFullscreen && (
          <Footer activeRoute={activeRoute} onNavigate={navigateTo} />
        )}
      </div>

      {/* Shareable Link Modal */}
      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        jsonText={jsonText}
      />

      {/* Multi-Format Converter Modal */}
      <ConvertModal
        isOpen={isConvertOpen}
        onClose={() => setIsConvertOpen(false)}
        jsonText={jsonText}
        parsedData={parsedData}
        onImportConvertedJson={(jsonStr) => {
          setJsonText(jsonStr);
          handleSelectWorkspaceTab('editor');
        }}
      />
    </div>
  );
}
