import React from 'react';
import { FooterTab } from './FooterModal';

interface FooterProps {
  onOpenTab: (tab: FooterTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenTab }) => {
  return (
    <footer className="bg-neutral-50 dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 px-4 py-3 text-xs text-neutral-500 dark:text-neutral-400 flex items-center justify-center select-none transition-colors z-30">
      <div className="flex flex-wrap justify-center gap-6">
        <button
          onClick={() => onOpenTab('about')}
          className="font-medium hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
        >
          About
        </button>
        <button
          onClick={() => onOpenTab('privacy')}
          className="font-medium hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
        >
          Privacy Policy
        </button>
        <button
          onClick={() => onOpenTab('terms')}
          className="font-medium hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
        >
          Terms & Conditions
        </button>
        <button
          onClick={() => onOpenTab('contact')}
          className="font-medium hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
        >
          Contact
        </button>
      </div>
    </footer>
  );
};
