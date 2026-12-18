/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar, PageId } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ContactPage } from './pages/ContactPage';

const PAGE_PATHS: Record<PageId, string> = {
  home: '/',
  about: '/about',
  services: '/services',
  portfolio: '/portfolio',
  contact: '/contact',
};

const PAGE_SEO: Record<PageId, { title: string; description: string }> = {
  home: {
    title: 'Vygraha Interiors & Constructions | Turnkey Construction & Interior Design in Bengaluru',
    description:
      'End-to-End Architectural Construction & Bespoke Interior Design in Bengaluru. Turnkey house construction, commercial fit-outs, retail showrooms, and residential interiors.',
  },
  about: {
    title: 'About Us | Vygraha Interiors & Constructions Bengaluru',
    description:
      'Meet the principal leadership team behind Vygraha Interiors & Constructions—over 15 years of turnkey civil construction and commercial interior execution across India.',
  },
  services: {
    title: 'Services | Construction & Commercial Interiors | Vygraha Bengaluru',
    description:
      'Explore Vygraha services: turnkey house construction, industrial & commercial builds, restaurant & F&B fit-outs, retail showrooms, healthcare clinics, and office interiors.',
  },
  portfolio: {
    title: 'Portfolio | Retail, F&B, Healthcare & Residential Projects | Vygraha',
    description:
      'View delivered turnkey projects by Vygraha across Bengaluru including Mokobara, Bewakoof, French Loaf, Gloria Jeans, Dr. Paws, Samsung, Tech Parks, and Residential Interiors.',
  },
  contact: {
    title: 'Contact & Consultation | Vygraha Interiors & Constructions Bengaluru',
    description:
      'Schedule a consultation with Vygraha Interiors & Constructions in Bengaluru for turnkey construction, commercial fit-outs, or residential interior execution.',
  },
};

const parsePageFromLocation = (): { page: PageId; fromHash: boolean } => {
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase() || '/';
  const matchedPath = (Object.entries(PAGE_PATHS) as [PageId, string][]).find(
    ([, p]) => p === path
  );
  if (matchedPath && matchedPath[0] !== 'home') {
    return { page: matchedPath[0], fromHash: false };
  }

  // Fallback for legacy hash URLs (e.g. /#portfolio)
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (['home', 'about', 'services', 'portfolio', 'contact'].includes(hash)) {
    return { page: hash as PageId, fromHash: true };
  }

  return { page: 'home', fromHash: false };
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(() => parsePageFromLocation().page);

  useEffect(() => {
    const { page, fromHash } = parsePageFromLocation();
    setCurrentPage(page);
    if (fromHash) {
      window.history.replaceState({ page }, '', PAGE_PATHS[page]);
    }

    const handlePopState = () => {
      setCurrentPage(parsePageFromLocation().page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Update document title, meta description, canonical URL, and OG tags per page for SEO
  useEffect(() => {
    const seo = PAGE_SEO[currentPage];
    const canonicalUrl = `https://vygraha.in${PAGE_PATHS[currentPage]}`;

    document.title = seo.title;

    const updateMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    updateMeta('meta[name="description"]', seo.description);
    updateMeta('meta[property="og:title"]', seo.title);
    updateMeta('meta[property="og:description"]', seo.description);
    updateMeta('meta[property="og:url"]', canonicalUrl);
    updateMeta('meta[name="twitter:title"]', seo.title);
    updateMeta('meta[name="twitter:description"]', seo.description);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', canonicalUrl);
  }, [currentPage]);

  const handleNavigate = (page: PageId) => {
    setCurrentPage(page);
    const targetPath = PAGE_PATHS[page];
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState({ page }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900 font-sans antialiased">
      {/* Top Bar Navigation */}
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
      />

      {/* Main Separate Page View */}
      <main className="flex-grow">
        {currentPage === 'home' && (
          <HomePage onNavigate={handleNavigate} />
        )}
        {currentPage === 'about' && (
          <AboutPage onNavigate={handleNavigate} />
        )}
        {currentPage === 'services' && (
          <ServicesPage onNavigate={handleNavigate} />
        )}
        {currentPage === 'portfolio' && (
          <PortfolioPage onNavigate={handleNavigate} />
        )}
        {currentPage === 'contact' && (
          <ContactPage />
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
