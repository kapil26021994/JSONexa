import React from 'react';
import { PageRoute, PAGE_PATHS } from '../types/routes';

interface FooterProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

const FOOTER_LINKS: { route: PageRoute; label: string; id?: string }[] = [
  { route: 'about', label: 'About' },
  { route: 'privacy', label: 'Privacy Policy' },
  { route: 'terms', label: 'Terms & Conditions' },
  { route: 'contact', label: 'Contact Us', id: 'footer-contact-us-btn' },
];

export const Footer: React.FC<FooterProps> = ({ activeRoute, onNavigate }) => {
  return (
    <footer className="bg-[#F3EFE8] dark:bg-[#222226] border-t border-[#E4DFD5] dark:border-[#323238] px-3 sm:px-4 py-2 sm:py-3 text-xs text-[#52525B] dark:text-[#A1A1AA] flex items-center justify-center select-none transition-colors z-30 shrink-0">
      <nav aria-label="Footer Navigation" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 sm:gap-6">
        {FOOTER_LINKS.map(({ route, label, id }) => {
          const isActive = activeRoute === route;
          return (
            <a
              key={route}
              id={id}
              href={PAGE_PATHS[route]}
              aria-current={isActive ? 'page' : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                onNavigate(route);
              }}
              className={`font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 underline-offset-4 ${
                isActive
                  ? 'text-[#C81E3D] dark:text-[#FB7185] font-semibold underline'
                  : 'hover:text-[#C81E3D] dark:hover:text-[#FB7185] hover:underline'
              }`}
            >
              {label}
            </a>
          );
        })}
      </nav>
    </footer>
  );
};
