import React, { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { HERO_MEDIA, type FlavourId } from '../data/flavours';
import { soundEngine } from '../utils/audio';

interface RefreshmentAndFinaleProps {
  onSelectFlavour: (id: FlavourId) => void;
}

const REFRESHMENT_PILLARS = [
  {
    metric: '4°C',
    title: 'Crisp Chilled Serve',
    description:
      'Served cold enough to bead glistening micro-droplets across the contoured bottle shoulder.',
  },
  {
    metric: '01',
    title: 'Velvet Dairy Texture',
    description:
      'Balanced creaminess that pours smooth over sculpted ice without losing lively refreshment.',
  },
  {
    metric: '360°',
    title: 'Tactile Sensory Ritual',
    description:
      'From the knurled twist cap to the chilled condensation grip, every touchpoint feels intentional.',
  },
];

export const RefreshmentAndFinaleSection: React.FC<RefreshmentAndFinaleProps> = ({
  onSelectFlavour,
}) => {
  const refreshRef = useRef<HTMLElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const section = refreshRef.current;
    if (!section || mq.matches) return;

    let visible = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { rootMargin: '100px 0px' }
    );
    io.observe(section);

    let raf = 0;
    const onScroll = () => {
      if (!visible || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = refreshRef.current;
        const bg = backdropRef.current;
        if (!el || !bg) return;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const ratio = Math.max(-1, Math.min(1, (vh * 0.5 - rect.top) / vh));
        bg.style.transform = `translate3d(0, ${Math.round(ratio * 22)}px, 0) scale(1.06)`;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <>
      {/* SECTION 7: REFRESHMENT ZONE */}
      <section
        ref={refreshRef}
        aria-label="Refreshment Zone"
        className="relative w-full py-24 md:py-32 overflow-hidden border-t border-white/10 bg-[#0A111A]"
      >
        <div
          ref={backdropRef}
          aria-hidden="true"
          className="absolute inset-0"
          style={{ transform: 'scale(1.06)' }}
        >
          <img
            src={HERO_MEDIA.refreshmentIceBackdrop}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A111A]/95 via-[#0A111A]/70 to-[#0A111A]/50" />
        </div>

        <div className="relative z-10 max-w-[1360px] mx-auto px-5 md:px-10">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.22em] text-[#93C5FD] uppercase font-medium">
              Refreshment Zone
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-[#FBF6EE] leading-tight">
              Cold Mist, Crystal Ice, Pure Velvet Chill
            </h2>
            <p className="mt-4 text-base text-[#D4DFEA] leading-relaxed">
              Where crystalline ice cubes plunge into silky white milk and cool mist settles over
              chilled reflections—refreshment captured at peak temperature.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {REFRESHMENT_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-xl bg-[#0D1724]/85 border border-white/12 p-7"
              >
                <p className="font-mono text-2xl font-medium text-[#93C5FD] tabular-nums">
                  {pillar.metric}
                </p>
                <h3 className="mt-3 font-display text-2xl font-semibold text-[#FBF6EE]">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#C7D6E5] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: FINAL PRODUCT CAMPAIGN */}
      <section
        aria-label="Final Product Campaign"
        className="relative w-full py-28 md:py-40 overflow-hidden border-t border-white/10 bg-[#170608]"
      >
        <img
          src={HERO_MEDIA.crimsonLiquidBackdrop}
          alt="Dramatic red studio explosion of creamy milk and dark molten chocolate"
          loading="lazy"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0E0707] via-[#1C0709]/65 to-[#0E0707]/80"
        />

        <div className="relative z-10 max-w-4xl mx-auto px-5 md:px-10 text-center">
          <p className="text-xs tracking-[0.24em] text-[#D6B278] uppercase font-medium">
            The Finale Campaign
          </p>
          <h2 className="mt-4 font-display text-4xl sm:text-5xl md:text-7xl font-semibold text-[#FBF6EE] leading-[1.04]">
            MAKE EVERY MOMENT KOOL.
          </h2>
          <p className="mt-5 text-base sm:text-lg text-[#E5D7CE] max-w-xl mx-auto leading-relaxed">
            Choose your signature mood—from molten dark chocolate to luminous saffron kesar,
            chilled badam, and velvet strawberry.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#flavours"
              onClick={() => {
                soundEngine.playLiquidSplash();
                onSelectFlavour('chocolate');
              }}
              className="inline-flex items-center gap-2.5 px-8 py-4 text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase bg-[#B5121B] text-white rounded-md hover:bg-[#990F17] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278]"
            >
              DISCOVER YOUR FLAVOUR
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="#products"
              onClick={() => soundEngine.playBottleInteraction()}
              className="inline-flex items-center px-7 py-4 text-xs sm:text-sm font-medium tracking-[0.1em] uppercase text-[#FBF6EE] border border-white/25 rounded-md hover:bg-white/10 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278]"
            >
              Return to 3D Studio
            </a>
          </div>
        </div>
      </section>

      {/* Quiet Luxury Editorial Footer */}
      <footer className="w-full bg-[#0A0505] border-t border-white/10 py-10">
        <div className="max-w-[1360px] mx-auto px-5 md:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A8968B]">
          <div>
            <p className="font-display text-base text-[#F8F3EC]">Amul Kool — The Liquid Experience</p>
            <p className="mt-1">
              Unofficial creative portfolio concept created for interactive design exploration. Not
              affiliated with or endorsed by Amul / GCMMF.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-[#C7B3A6]">
            <a href="#home" className="hover:text-white transition-colors">
              Home
            </a>
            <a href="#experience" className="hover:text-white transition-colors">
              Experience
            </a>
            <a href="#flavours" className="hover:text-white transition-colors">
              Flavours
            </a>
            <a href="#products" className="hover:text-white transition-colors">
              Products
            </a>
            <a href="#story" className="hover:text-white transition-colors">
              Our Story
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
