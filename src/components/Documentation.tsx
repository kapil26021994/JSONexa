import React from 'react';
import { FileJson, ListTree, Repeat2, Code2, Download, Zap } from 'lucide-react';

export const Documentation: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 md:py-20 text-neutral-800 dark:text-neutral-200">
      
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white mb-4">
          The Ultimate JSON Assistant
        </h2>
        <p className="text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
          JSONexa is your all-in-one workspace for formatting, inspecting, diffing, and converting JSON data directly in your browser. 
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        
        {/* Feature 1 */}
        <div className="bg-neutral-50 dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800 transition-all hover:shadow-md">
          <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center mb-6">
            <FileJson className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold mb-3">Format & Minify</h3>
          <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed text-sm">
            Quickly beautify messy JSON payloads into readable, structured formats. Toggle between 2 spaces, 4 spaces, or tab indentation. Alternatively, minify your JSON to remove all whitespace for compact payload sizes.
          </p>
        </div>

        {/* Feature 2 */}
        <div className="bg-neutral-50 dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800 transition-all hover:shadow-md">
          <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center mb-6">
            <Zap className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold mb-3">Syntax Repair</h3>
          <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed text-sm">
            Tired of missing quotes, trailing commas, or unescaped characters breaking your JSON? The one-click Auto-Fix tool detects and repairs common structural errors instantly so you can get back to work.
          </p>
        </div>

        {/* Feature 3 */}
        <div className="bg-neutral-50 dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800 transition-all hover:shadow-md">
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center mb-6">
            <ListTree className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold mb-3">Interactive Tree View</h3>
          <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed text-sm">
            Navigate massive JSON documents effortlessly. The Tree View visually parses objects and arrays into collapsible nodes, making it easy to drill down into deeply nested properties and copy their exact paths.
          </p>
        </div>

        {/* Feature 4 */}
        <div className="bg-neutral-50 dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800 transition-all hover:shadow-md">
          <div className="w-12 h-12 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-xl flex items-center justify-center mb-6">
            <Repeat2 className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold mb-3">Diff & Compare</h3>
          <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed text-sm">
            Spot differences between two JSON payloads in seconds. Paste your original and modified files to see exactly what properties were added, removed, or changed with line-by-line semantic highlighting.
          </p>
        </div>

        {/* Feature 5 */}
        <div className="bg-neutral-50 dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800 transition-all hover:shadow-md">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-6">
            <Code2 className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold mb-3">Data Conversion</h3>
          <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed text-sm">
            Seamlessly translate your JSON into other popular data interchange formats. Convert structures to YAML, XML, or encode/decode them using Base64 with a single click.
          </p>
        </div>

        {/* Feature 6 */}
        <div className="bg-neutral-50 dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800 transition-all hover:shadow-md">
          <div className="w-12 h-12 bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-400 rounded-xl flex items-center justify-center mb-6">
            <Download className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold mb-3">Export to CSV</h3>
          <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed text-sm">
            Extract arrays of objects out of your JSON and flatten them into a spreadsheet. The CSV Export tool intelligently handles flat properties, mapping them into columns you can open directly in Excel or Google Sheets.
          </p>
        </div>

      </div>

    </div>
  );
};
