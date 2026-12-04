import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { soundEngine } from '../utils/audio';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Experience', href: '#experience' },
  { label: 'Flavours', href: '#flavours' },
  { label: 'Our Story', href: '#story' },
  { label: 'Products', href: '#products' },
] as const;

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = () => {
    soundEngine.playSoftTransition();
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#0E0707]/95 border-b border-white/10'
          : 'bg-gradient-to-b from-[#0E0707]/85 to-transparent'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={handleNavClick}
          className="font-display text-xl md:text-2xl font-semibold tracking-tight text-[#F8F3EC] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278] rounded"
        >
          Amul Kool
        </a>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={handleNavClick}
              className="text-sm font-medium text-[#E5D7CE] hover:text-white transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 hover:after:w-full after:bg-[#D6B278] after:transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278] rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#flavours"
            onClick={() => {
              soundEngine.playLiquidSplash();
              setMobileOpen(false);
            }}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-xs font-semibold tracking-wider uppercase bg-[#B5121B] text-white rounded-md hover:bg-[#990F17] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278]"
          >
            Explore Flavours
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#F8F3EC] hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278]"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden bg-[#0E0707] border-t border-white/10 px-6 py-5 flex flex-col gap-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={handleNavClick}
              className="py-3 text-base font-medium text-[#E5D7CE] hover:text-white border-b border-white/5 last:border-b-0"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#flavours"
            onClick={() => {
              soundEngine.playLiquidSplash();
              setMobileOpen(false);
            }}
            className="mt-4 w-full py-3 text-center text-sm font-semibold tracking-wider uppercase bg-[#B5121B] text-white rounded-md hover:bg-[#990F17] transition-colors"
          >
            Explore Flavours
          </a>
        </nav>
      )}
    </header>
  );
};
