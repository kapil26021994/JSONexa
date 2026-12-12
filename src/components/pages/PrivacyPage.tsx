import React from 'react';
import { Shield, Lock, Share2, EyeOff, WifiOff } from 'lucide-react';
import { PageRoute, PAGE_PATHS } from '../../types/routes';
import { PageShell } from './PageShell';

interface PrivacyPageProps {
  onNavigate: (route: PageRoute) => void;
}

const PRIVACY_PILLARS = [
  {
    icon: Lock,
    title: '1. Zero Server-Side Storage or Transmission',
    body: 'JSONexa processes 100% of your JSON payloads, diffs, JSONPath queries, and format conversions locally inside your browser tab using JavaScript and Web Workers. We do not operate a backend payload database, and your input is never uploaded to remote servers.',
  },
  {
    icon: Share2,
    title: '2. Client-Side URL Hash Sharing',
    body: 'When you generate a shareable link, JSONexa encodes your payload directly into the URL fragment (#json=...). Browsers do not transmit URL fragments to web servers, allowing recipients to decode the link locally on their own machine.',
  },
  {
    icon: EyeOff,
    title: '3. No Tracking Cookies or Behavioral Analytics',
    body: 'We do not deploy advertising pixels, third-party behavioral trackers, or cross-site tracking cookies. Your browser only stores minimal local preferences—such as your selected light or dark theme—via standard localStorage.',
  },
  {
    icon: WifiOff,
    title: '4. Instant Offline Verification',
    body: 'You can independently verify our privacy architecture at any time: load JSONexa, disconnect from the internet, and continue formatting, validating, repairing, querying, diffing, and exporting JSON without interruption.',
  },
];

export const PrivacyPage: React.FC<PrivacyPageProps> = ({ onNavigate }) => {
  return (
    <PageShell
      eyebrow="Privacy Policy"
      title="Your JSON payloads never leave your browser"
      subtitle="JSONexa is engineered from the ground up as a local-first workspace. Sensitive tokens, API responses, and internal schemas remain strictly on your machine."
    >
      <div className="space-y-4">
        {PRIVACY_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <section
              key={pillar.title}
              className="p-5 sm:p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] space-y-2"
            >
              <div className="flex items-center gap-2.5">
                <Icon className="w-5 h-5 text-[#C81E3D] dark:text-[#FB7185] shrink-0" />
                <h2 className="font-display font-bold text-base sm:text-lg text-[#18181B] dark:text-[#FAFAFA]">
                  {pillar.title}
                </h2>
              </div>
              <p className="text-sm text-[#52525B] dark:text-[#D4D4D8] leading-relaxed">
                {pillar.body}
              </p>
            </section>
          );
        })}
      </div>

      <section className="p-5 sm:p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] space-y-2">
        <div className="flex items-center gap-2.5">
          <Shield className="w-5 h-5 text-[#15803D] dark:text-[#34D399] shrink-0" />
          <h2 className="font-display font-bold text-base sm:text-lg text-[#18181B] dark:text-[#FAFAFA]">
            Contact &amp; Inquiry Handling
          </h2>
        </div>
        <p className="text-sm text-[#52525B] dark:text-[#D4D4D8] leading-relaxed">
          If you choose to reach out through our{' '}
          <a
            href={PAGE_PATHS.contact}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('contact');
            }}
            className="font-semibold text-[#C81E3D] dark:text-[#FB7185] hover:underline"
          >
            Contact Us page
          </a>
          , your name, email address, mobile number, and message are formatted locally for your email client and are only shared when you send the message.
        </p>
      </section>
    </PageShell>
  );
};
