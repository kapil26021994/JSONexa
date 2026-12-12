import React from 'react';
import { FileJson, ListTree, Repeat2, Code2, Download, Zap } from 'lucide-react';

export const Documentation: React.FC = () => {
  return (
    <section aria-label="JSONexa Capabilities" className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 md:py-16 text-[#18181B] dark:text-[#FAFAFA]">
      <div className="text-center mb-12">
        <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#18181B] dark:text-[#FAFAFA] mb-4 text-balance">
          The Precision JSON Workspace
        </h2>
        <p className="text-base md:text-lg text-[#52525B] dark:text-[#A1A1AA] max-w-2xl mx-auto leading-relaxed">
          JSONexa is your all-in-one workspace for formatting, validating, querying with JSONPath, diffing, and converting JSON data directly inside your browser.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Feature 1 */}
        <div className="bg-[#FFFFFF] dark:bg-[#18181B] rounded-xl p-6 border border-[#E4DFD5] dark:border-[#2E2E35] shadow-xs transition-colors">
          <div className="w-10 h-10 bg-[#FFF1F2] dark:bg-[#3B0D18] text-[#C81E3D] dark:text-[#FB7185] border border-[#FECDD3] dark:border-[#881337] rounded-lg flex items-center justify-center mb-5">
            <FileJson className="w-5 h-5" />
          </div>
          <h3 className="font-display text-lg font-bold mb-2 text-[#18181B] dark:text-[#FAFAFA]">Format &amp; Minify</h3>
          <p className="text-[#52525B] dark:text-[#A1A1AA] leading-relaxed text-sm">
            Beautify messy JSON payloads into readable, structured layouts with adjustable indentation, or switch to compact minification for lean payloads.
          </p>
        </div>

        {/* Feature 2 */}
        <div className="bg-[#FFFFFF] dark:bg-[#18181B] rounded-xl p-6 border border-[#E4DFD5] dark:border-[#2E2E35] shadow-xs transition-colors">
          <div className="w-10 h-10 bg-[#FFFBEB] dark:bg-[#451A03]/60 text-[#D97706] dark:text-[#FBBF24] border border-[#FDE68A] dark:border-[#92400E] rounded-lg flex items-center justify-center mb-5">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="font-display text-lg font-bold mb-2 text-[#18181B] dark:text-[#FAFAFA]">Syntax Pointer &amp; Auto-Fix</h3>
          <p className="text-[#52525B] dark:text-[#A1A1AA] leading-relaxed text-sm">
            Pinpoint exact line, column, and character pointers (^) on any syntax error, and auto-repair missing quotes, commas, or comments in one click.
          </p>
        </div>

        {/* Feature 3 */}
        <div className="bg-[#FFFFFF] dark:bg-[#18181B] rounded-xl p-6 border border-[#E4DFD5] dark:border-[#2E2E35] shadow-xs transition-colors">
          <div className="w-10 h-10 bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#15803D] dark:text-[#34D399] border border-[#A7F3D0] dark:border-[#065F46] rounded-lg flex items-center justify-center mb-5">
            <ListTree className="w-5 h-5" />
          </div>
          <h3 className="font-display text-lg font-bold mb-2 text-[#18181B] dark:text-[#FAFAFA]">Tree View &amp; JSONPath</h3>
          <p className="text-[#52525B] dark:text-[#A1A1AA] leading-relaxed text-sm">
            Navigate deep structures with collapsible nodes, extract matching values live using JSONPath queries, and copy exact paths instantly.
          </p>
        </div>

        {/* Feature 4 */}
        <div className="bg-[#FFFFFF] dark:bg-[#18181B] rounded-xl p-6 border border-[#E4DFD5] dark:border-[#2E2E35] shadow-xs transition-colors">
          <div className="w-10 h-10 bg-[#FFF1F2] dark:bg-[#3B0D18] text-[#C81E3D] dark:text-[#FB7185] border border-[#FECDD3] dark:border-[#881337] rounded-lg flex items-center justify-center mb-5">
            <Repeat2 className="w-5 h-5" />
          </div>
          <h3 className="font-display text-lg font-bold mb-2 text-[#18181B] dark:text-[#FAFAFA]">Diff &amp; Compare</h3>
          <p className="text-[#52525B] dark:text-[#A1A1AA] leading-relaxed text-sm">
            Spot structural differences between two JSON payloads in seconds with added, removed, and modified property breakdowns.
          </p>
        </div>

        {/* Feature 5 */}
        <div className="bg-[#FFFFFF] dark:bg-[#18181B] rounded-xl p-6 border border-[#E4DFD5] dark:border-[#2E2E35] shadow-xs transition-colors">
          <div className="w-10 h-10 bg-[#F3EFE8] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#DDD6CA] dark:border-[#3F3F46] rounded-lg flex items-center justify-center mb-5">
            <Code2 className="w-5 h-5" />
          </div>
          <h3 className="font-display text-lg font-bold mb-2 text-[#18181B] dark:text-[#FAFAFA]">Data Conversion</h3>
          <p className="text-[#52525B] dark:text-[#A1A1AA] leading-relaxed text-sm">
            Translate structured JSON directly into YAML, XML, or Base64—and decode Base64 strings back into valid JSON locally.
          </p>
        </div>

        {/* Feature 6 */}
        <div className="bg-[#FFFFFF] dark:bg-[#18181B] rounded-xl p-6 border border-[#E4DFD5] dark:border-[#2E2E35] shadow-xs transition-colors">
          <div className="w-10 h-10 bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#15803D] dark:text-[#34D399] border border-[#A7F3D0] dark:border-[#065F46] rounded-lg flex items-center justify-center mb-5">
            <Download className="w-5 h-5" />
          </div>
          <h3 className="font-display text-lg font-bold mb-2 text-[#18181B] dark:text-[#FAFAFA]">Export to CSV</h3>
          <p className="text-[#52525B] dark:text-[#A1A1AA] leading-relaxed text-sm">
            Flatten arrays of JSON objects into RFC-compliant CSV spreadsheets ready for Excel, Google Sheets, and analytics pipelines.
          </p>
        </div>
      </div>
    </section>
  );
};
