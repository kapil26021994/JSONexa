import React from 'react';
import { FooterTab } from './FooterModal';

interface FooterProps {
  onOpenTab: (tab: FooterTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenTab }) => {
  return (
    <footer className="bg-[#F3EFE8] dark:bg-[#222226] border-t border-[#E4DFD5] dark:border-[#323238] px-4 py-3 text-xs text-[#52525B] dark:text-[#A1A1AA] flex items-center justify-center select-none transition-colors z-30">
      <div className="flex flex-wrap justify-center gap-6">
        <button
          onClick={() => onOpenTab('about')}
          className="font-medium hover:text-[#C81E3D] dark:hover:text-[#FB7185] transition-colors cursor-pointer"
        >
          About
        </button>
        <button
          onClick={() => onOpenTab('privacy')}
          className="font-medium hover:text-[#C81E3D] dark:hover:text-[#FB7185] transition-colors cursor-pointer"
        >
          Privacy Policy
        </button>
        <button
          onClick={() => onOpenTab('terms')}
          className="font-medium hover:text-[#C81E3D] dark:hover:text-[#FB7185] transition-colors cursor-pointer"
        >
          Terms &amp; Conditions
        </button>
        <button
          onClick={() => onOpenTab('contact')}
          className="font-medium hover:text-[#C81E3D] dark:hover:text-[#FB7185] transition-colors cursor-pointer"
          id="footer-contact-us-btn"
        >
          Contact Us
        </button>
      </div>
    </footer>
  );
};
