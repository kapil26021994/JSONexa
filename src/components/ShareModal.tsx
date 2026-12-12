import React, { useState } from 'react';
import { X, Copy, Check, Share2, ShieldCheck, Link, Globe } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  jsonText: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, jsonText }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Generate Base64 shareable hash URL safely
  let shareUrl = '';
  try {
    const encoded = btoa(unescape(encodeURIComponent(jsonText)));
    const baseUrl = window.location.origin + window.location.pathname;
    shareUrl = `${baseUrl}#json=${encoded}`;
  } catch (e) {
    shareUrl = window.location.href;
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
      <div className="bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4DFD5] dark:border-[#323238] bg-[#FAF8F5] dark:bg-[#222226]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FFF1F2] dark:bg-[#3B0D18] text-[#C81E3D] dark:text-[#FB7185] border border-[#FECDD3] dark:border-[#881337]">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#18181B] dark:text-[#FAFAFA]">
                Shareable JSON Link
              </h3>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Generate a permanent, encoded URL snippet
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#71717A] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div className="p-3 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/50 border border-[#A7F3D0] dark:border-[#065F46] flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#15803D] dark:text-[#34D399] shrink-0 mt-0.5" />
            <div className="text-xs text-[#15803D] dark:text-[#34D399]">
              <span className="font-semibold">100% Client-Side Privacy:</span> The JSON data is compressed inside the URL hash fragment (`#`). No server stores or logs your payload.
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#18181B] dark:text-[#FAFAFA] mb-1.5">
              Share Permalink:
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="w-full pl-8 pr-3 py-2 text-xs font-mono bg-[#FAF8F5] dark:bg-[#121214] border border-[#DDD6CA] dark:border-[#323238] rounded-xl text-[#18181B] dark:text-[#FAFAFA] select-all focus:outline-none focus:ring-2 focus:ring-[#C81E3D]"
                />
                <Link className="w-3.5 h-3.5 text-[#71717A] dark:text-[#A1A1AA] absolute left-2.5 top-2.5" />
              </div>
              <button
                onClick={handleCopy}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer shrink-0 shadow-xs"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-[#52525B] dark:text-[#A1A1AA] pt-1">
            <Globe className="w-3.5 h-3.5 text-[#C81E3D] dark:text-[#FB7185] shrink-0" />
            <span>Anyone with this link can view and edit the JSON payload in their browser.</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-5 py-3 border-t border-[#E4DFD5] dark:border-[#323238] bg-[#FAF8F5] dark:bg-[#222226]">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
