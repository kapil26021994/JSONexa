import React from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  SearchCode,
  Wrench,
  GitCompare,
  FileSpreadsheet,
  ArrowRight,
} from 'lucide-react';
import { PageRoute, PAGE_PATHS } from '../../types/routes';
import { PageShell } from './PageShell';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

const CAPABILITIES = [
  {
    icon: CheckCircle2,
    title: 'Exact Line, Column & Caret Diagnostics',
    description:
      'Every syntax issue displays the exact line, column, character offset, an inline snippet pointer (^), and a one-click Jump action straight into the editor.',
  },
  {
    icon: Wrench,
    title: 'Stateful JSON Auto-Repair',
    description:
      'Fix JSON repairs incomplete boolean or null tokens, missing commas or colons, unclosed strings or brackets, single quotes, unquoted keys, and comments without altering URLs inside string values.',
  },
  {
    icon: SearchCode,
    title: 'Built-In JSONPath & Quick Queries',
    description:
      'Inspect nested payloads using recursive descent ($..key), wildcards, slices, filters, auto-detected Quick Queries, and an Extracted Output pane.',
  },
  {
    icon: GitCompare,
    title: 'Interactive Tree View & Visual Diff',
    description:
      'Drill through large payloads with collapsible tree depth controls or compare left and right JSON documents side by side with clear change indicators.',
  },
  {
    icon: FileSpreadsheet,
    title: 'Multi-Format Export & Conversion',
    description:
      'Beautify, minify, export arrays directly to RFC 4180 CSV spreadsheets, or convert JSON payloads cleanly to YAML, XML, and Base64.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero-Upload Client Architecture',
    description:
      'All parsing, formatting, validation, and conversions execute locally inside your browser using JavaScript and Web Workers—never touching an external server.',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <PageShell
      eyebrow="About JSONexa"
      title="A fast, privacy-first JSON workspace built for everyday engineering"
      subtitle="JSONexa brings formatting, exact syntax diagnostics, stateful repair, JSONPath querying, tree inspection, diff comparison, and multi-format exports into one browser-native tool."
    >
      {/* Core Capabilities Grid */}
      <section aria-labelledby="about-capabilities-heading" className="space-y-4">
        <h2
          id="about-capabilities-heading"
          className="font-display font-bold text-xl text-[#18181B] dark:text-[#FAFAFA]"
        >
          What makes JSONexa different
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] space-y-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-5 h-5 text-[#C81E3D] dark:text-[#FB7185] shrink-0" />
                  <h3 className="font-display font-bold text-base text-[#18181B] dark:text-[#FAFAFA]">
                    {item.title}
                  </h3>
                </div>
                <p className="text-sm text-[#52525B] dark:text-[#D4D4D8] leading-relaxed">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Architecture & CTA Strip */}
      <section className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <h2 className="font-display font-bold text-lg text-[#18181B] dark:text-[#FAFAFA]">
            Built for sensitive API payloads &amp; rapid debugging
          </h2>
          <p className="text-sm text-[#52525B] dark:text-[#D4D4D8] leading-relaxed">
            Whether you are inspecting production webhook payloads, repairing broken configuration files, or flattening records to CSV, your data stays on your device from start to finish.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={PAGE_PATHS.workspace}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('workspace');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open JSON Editor</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </a>
          <a
            href={PAGE_PATHS.contact}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('contact');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#DDD6CA] dark:border-[#3F3F46] bg-[#FAF8F5] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <span>Contact Us</span>
          </a>
        </div>
      </section>
    </PageShell>
  );
};
