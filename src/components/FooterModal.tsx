import React, { useState, useEffect } from 'react';
import { X, Shield, Landmark, MessageSquare, Info, Award, CheckCircle2 } from 'lucide-react';

export type FooterTab = 'about' | 'privacy' | 'terms' | 'contact';

interface FooterModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab: FooterTab;
}

export const FooterModal: React.FC<FooterModalProps> = ({ isOpen, onClose, initialTab }) => {
  const [activeTab, setActiveTab] = useState<FooterTab>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 shrink-0">
              {activeTab === 'about' && <Info className="w-5 h-5" />}
              {activeTab === 'privacy' && <Shield className="w-5 h-5" />}
              {activeTab === 'terms' && <Landmark className="w-5 h-5" />}
              {activeTab === 'contact' && <MessageSquare className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base text-neutral-900 dark:text-neutral-100 capitalize truncate">
                {activeTab === 'about' && 'About JSONexa'}
                {activeTab === 'privacy' && 'Privacy Policy'}
                {activeTab === 'terms' && 'Terms & Conditions'}
                {activeTab === 'contact' && 'Contact & Feedback'}
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                {activeTab === 'about' && 'The Ultimate JSON Workspace'}
                {activeTab === 'privacy' && 'How we keep your payloads 100% private'}
                {activeTab === 'terms' && 'Simple open-source terms of use'}
                {activeTab === 'contact' && 'Reach out to the developers'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg transition-colors cursor-pointer shrink-0 ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Buttons Navigation */}
        <div className="flex border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/20 dark:bg-neutral-900/10 px-3 sm:px-4 py-2 gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('about')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'about'
                ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            About
          </button>
          <button
            onClick={() => setActiveTab('privacy')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'privacy'
                ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            Privacy Policy
          </button>
          <button
            onClick={() => setActiveTab('terms')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'terms'
                ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            Terms & Conditions
          </button>
          <button
            onClick={() => setActiveTab('contact')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'contact'
                ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            Contact
          </button>
        </div>

        {/* Content Section - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed scroll-smooth">
          
          {/* ABOUT TAB */}
          {activeTab === 'about' && (
            <div className="space-y-4">
              <p>
                <strong>JSONexa</strong> is a state-of-the-art interactive workspace built specifically for engineers, data analysts, and software developers who interact with JSON formatted data daily.
              </p>
              <h4 className="font-bold text-neutral-900 dark:text-white text-base mt-4">Key Capabilities:</h4>
              <ul className="space-y-2.5">
                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Format & Beautify:</strong> Automatically convert unreadable or minified payloads into clean structures with adjustable spacing or minification.</span>
                </li>
                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>One-Click Auto-Repair:</strong> Heal syntax invalidities (missing quotes, double quotes, trailing commas) with our sophisticated parser logic.</span>
                </li>
                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Multi-Format Translation:</strong> Convert and export datasets seamlessly into standard YAML, XML, or flatten them to CSV spreadsheets.</span>
                </li>
                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Interactive Tree and Diffing:</strong> Spot payload diffs instantly and drill down deep structures with collapsible hierarchical trees.</span>
                </li>
              </ul>
              <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-950/50 flex items-center gap-3">
                <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span className="text-xs text-indigo-950 dark:text-indigo-300">
                  Fully client-side, lightweight, secure, and blazing fast using modern Web Worker technology.
                </span>
              </div>
            </div>
          )}

          {/* PRIVACY POLICY TAB */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <h4 className="font-bold text-neutral-900 dark:text-white text-base">Key Privacy Commitments:</h4>
              <ul className="list-disc pl-5 space-y-2 text-sm">
                <li><strong>No Server-side Storage:</strong> We do not host databases, track metrics, or upload payload records to our servers.</li>
                <li><strong>Safe Link Sharing:</strong> When sharing permanent links, JSONexa encodes your JSON within the URL hash (#) character, meaning it is processed locally in the viewer's browser and never hits a backend database.</li>
                <li><strong>Zero Cookies / Trackers:</strong> We do not run marketing analytics, pixel trackers, or third-party behavioral cookies.</li>
              </ul>
              <p className="text-xs text-neutral-400 mt-4">
                You can audit this safety guarantee anytime: disconnect your computer from the Internet and notice every formatting, minification, tree exploration, and conversion feature continues working seamlessly offline.
              </p>
            </div>
          )}

          {/* TERMS & CONDITIONS TAB */}
          {activeTab === 'terms' && (
            <div className="space-y-4">
              <p>
                By using JSONexa, you agree to these very simple and builder-friendly terms of use:
              </p>
              <h4 className="font-bold text-neutral-900 dark:text-white text-base">Usage Terms:</h4>
              <ul className="list-disc pl-5 space-y-2 text-sm">
                <li><strong>Free of Charge:</strong> JSONexa is 100% free to use for personal, academic, educational, and production-scale professional purposes.</li>
                <li><strong>As-Is Provisioning:</strong> The web app is delivered "as is" without representations or warranty guarantees. The developer shall not be liable for payload mistakes or unintended workflow disruptions.</li>
                <li><strong>Responsible Exploitation:</strong> You must not attempt to abuse shareable hashes or utilize this toolkit in ways that cause security hazards or disrupt web infrastructure.</li>
              </ul>
              <p>
                JSONexa is built in compliance with open-source MIT software licenses, allowing developers globally to study, refactor, and leverage these workflows with confidence.
              </p>
            </div>
          )}

          {/* CONTACT TAB */}
          {activeTab === 'contact' && (
            <div className="space-y-4">
              <p>
                Have questions, found a bug, or have a feature idea? We would love to hear from you. Help us shape the future of JSONexa!
              </p>
              <div className="bg-neutral-50 dark:bg-neutral-950 p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                  <span className="text-xs font-semibold text-neutral-500">EMAIL SUPPORT:</span>
                  <a href="mailto:sonikapil929@gmail.com" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium text-sm break-all">
                    sonikapil929@gmail.com
                  </a>
                </div>
              </div>
              <p className="text-xs text-neutral-400">
                Response time is typically within 24 to 48 hours for code submissions and feedback queries.
              </p>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end px-5 py-3.5 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-xs"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
