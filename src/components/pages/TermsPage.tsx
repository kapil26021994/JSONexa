import React from 'react';
import { Landmark, CheckCircle2, AlertTriangle, Scale } from 'lucide-react';
import { PageRoute, PAGE_PATHS } from '../../types/routes';
import { PageShell } from './PageShell';

interface TermsPageProps {
  onNavigate: (route: PageRoute) => void;
}

const TERMS_SECTIONS = [
  {
    icon: CheckCircle2,
    title: '1. Free Personal & Commercial Use',
    body: 'JSONexa is provided free of charge for personal, academic, open-source, and commercial engineering workflows. No registration, subscription, or license key is required to use any formatting, repair, diff, query, or export feature.',
  },
  {
    icon: Scale,
    title: '2. Open-Source MIT Alignment',
    body: 'JSONexa follows permissive open-source MIT software principles. You may inspect, rely on, and integrate its outputs freely in your development pipelines.',
  },
  {
    icon: Landmark,
    title: '3. Acceptable & Responsible Usage',
    body: 'You agree not to use shareable URL fragments, automated scraping, or malformed inputs to disrupt hosting infrastructure, inject malicious links, or violate applicable laws.',
  },
  {
    icon: AlertTriangle,
    title: '4. As-Is Provisioning & Output Verification',
    body: 'JSONexa is delivered "as is" without warranties of any kind, express or implied. While our stateful repair engine and converters are designed for precision, you remain responsible for reviewing repaired or converted payloads before deploying them to production systems.',
  },
];

export const TermsPage: React.FC<TermsPageProps> = ({ onNavigate }) => {
  return (
    <PageShell
      eyebrow="Terms & Conditions"
      title="Clear, developer-friendly terms of use"
      subtitle="By accessing or using JSONexa, you agree to these straightforward terms governing local workspace tools and generated exports."
    >
      <div className="space-y-4">
        {TERMS_SECTIONS.map((section) => {
          const Icon = section.icon;
          return (
            <section
              key={section.title}
              className="p-5 sm:p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] space-y-2"
            >
              <div className="flex items-center gap-2.5">
                <Icon className="w-5 h-5 text-[#C81E3D] dark:text-[#FB7185] shrink-0" />
                <h2 className="font-display font-bold text-base sm:text-lg text-[#18181B] dark:text-[#FAFAFA]">
                  {section.title}
                </h2>
              </div>
              <p className="text-sm text-[#52525B] dark:text-[#D4D4D8] leading-relaxed">
                {section.body}
              </p>
            </section>
          );
        })}
      </div>

      <section className="p-5 sm:p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#52525B] dark:text-[#D4D4D8] leading-relaxed">
          Have a licensing question or need clarification about using JSONexa inside your organization?
        </p>
        <a
          href={PAGE_PATHS.contact}
          onClick={(e) => {
            e.preventDefault();
            onNavigate('contact');
          }}
          className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          Reach Out via Contact Page
        </a>
      </section>
    </PageShell>
  );
};
