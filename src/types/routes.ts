export type PageRoute = 'workspace' | 'about' | 'privacy' | 'terms' | 'contact';

export const PAGE_PATHS: Record<PageRoute, string> = {
  workspace: '/',
  about: '/about',
  privacy: '/privacy-policy',
  terms: '/terms',
  contact: '/contact',
};

export interface RouteMetadata {
  title: string;
  description: string;
}

export const ROUTE_METADATA: Record<PageRoute, RouteMetadata> = {
  workspace: {
    title: 'JSONexa — Fast, Privacy-First JSON Developer Toolkit',
    description:
      'Format, validate with line pointers, auto-repair, query with JSONPath, diff, and convert JSON to CSV, YAML, or XML locally in your browser with JSONexa.',
  },
  about: {
    title: 'About JSONexa — Privacy-First JSON Formatter & Developer Workspace',
    description:
      'Learn how JSONexa delivers zero-upload JSON formatting, exact line and caret syntax diagnostics, stateful auto-repair, JSONPath queries, and format exports.',
  },
  privacy: {
    title: 'Privacy Policy — JSONexa',
    description:
      'JSONexa runs 100% client-side in your browser with zero server storage, no tracking cookies, and URL-hash permalink sharing.',
  },
  terms: {
    title: 'Terms & Conditions — JSONexa',
    description:
      'Read the simple, developer-friendly Terms & Conditions and MIT open-source usage terms for the JSONexa browser toolkit.',
  },
  contact: {
    title: 'Contact Us — JSONexa',
    description:
      'Send feedback, bug reports, or feature suggestions to the JSONexa team using our direct contact form.',
  },
};

export function resolveRouteFromPathname(pathname: string): PageRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/about') return 'about';
  if (normalized === '/privacy' || normalized === '/privacy-policy') return 'privacy';
  if (normalized === '/terms' || normalized === '/terms-and-conditions') return 'terms';
  if (normalized === '/contact' || normalized === '/contact-us') return 'contact';
  return 'workspace';
}
