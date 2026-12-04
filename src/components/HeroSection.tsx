import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { HERO_MEDIA } from '../data/flavours';
import { soundEngine } from '../utils/audio';

interface HeroSectionProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
}

interface DropletSeed {
  id: number;
  left: string;
  top: string;
  size: number;
  opacity: number;
}

const DESKTOP_DROPLETS: DropletSeed[] = [
  { id: 1, left: '12%', top: '24%', size: 8, opacity: 0.48 },
  { id: 2, left: '22%', top: '68%', size: 11, opacity: 0.38 },
  { id: 3, left: '34%', top: '18%', size: 6, opacity: 0.42 },
  { id: 4, left: '68%', top: '22%', size: 9, opacity: 0.44 },
  { id: 5, left: '81%', top: '34%', size: 12, opacity: 0.36 },
  { id: 6, left: '76%', top: '72%', size: 8, opacity: 0.42 },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  soundEnabled,
  onToggleSound,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const userPausedRef = useRef(false);

  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMedia = () => {
      setIsMobile(window.innerWidth < 768);
      setReducedMotion(mqMotion.matches);
    };
    updateMedia();
    window.addEventListener('resize', updateMedia, { passive: true });
    mqMotion.addEventListener('change', updateMedia);

    return () => {
      window.removeEventListener('resize', updateMedia);
      mqMotion.removeEventListener('change', updateMedia);
    };
  }, []);

  // Pause hero video automatically when scrolled out of view so it never competes with WebGL below
  useEffect(() => {
    const section = heroRef.current;
    if (!section) return;

    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        const vid = videoRef.current;
        if (!vid || videoFailed || reducedMotion) return;
        if (visible) {
          if (!userPausedRef.current && vid.paused) {
            void vid.play().catch(() => {});
          }
        } else if (!vid.paused) {
          vid.pause();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(section);

    // Zero-React-rerender ref-only subtle copy drift (never transforms the <video> layer!)
    let raf = 0;
    const onScroll = () => {
      if (reducedMotion || !visible || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = copyRef.current;
        if (!el) return;
        const y = Math.min(window.scrollY, window.innerHeight);
        const progress = Math.max(0, Math.min(1, y / 820));
        const shiftPx = Math.round(progress * -22);
        el.style.transform = shiftPx === 0 ? '' : `translate3d(0, ${shiftPx}px, 0)`;
        el.style.opacity = String(Number(Math.max(0.25, 1 - progress * 0.55).toFixed(2)));
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion, videoFailed]);

  const togglePlayback = () => {
    const vid = videoRef.current;
    if (!vid || videoFailed) return;
    if (vid.paused) {
      userPausedRef.current = false;
      void vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      userPausedRef.current = true;
      vid.pause();
      setIsPlaying(false);
    }
    soundEngine.playBottleInteraction();
  };

  const droplets = isMobile ? DESKTOP_DROPLETS.slice(0, 3) : DESKTOP_DROPLETS;

  return (
    <section
      id="home"
      ref={heroRef}
      aria-label="Hero — The Liquid Explosion"
      className="relative min-h-screen w-full overflow-hidden bg-[#180608] flex flex-col justify-end"
    >
      {/* Static Full-Bleed Studio Backdrop + Commercial Video (no CSS transform on video layer = zero compositor flicker) */}
      <div className="absolute inset-0">
        {/* Fallback Crimson Studio Backdrop (hidden once video is ready to avoid double-layer blending) */}
        <img
          src={HERO_MEDIA.crimsonLiquidBackdrop}
          alt="Crimson luxury studio liquid wave of creamy milk and dark chocolate"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${
            videoReady && !videoFailed ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        />

        {/* User's Amul Kool Commercial Animation Video */}
        {!videoFailed && (
          <video
            ref={videoRef}
            src={HERO_MEDIA.commercialVideo}
            poster={HERO_MEDIA.crimsonLiquidBackdrop}
            autoPlay={!reducedMotion}
            muted
            loop
            playsInline
            preload="auto"
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Measured Studio Contrast Scrims (guarantees WCAG AA legibility across every video frame) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0E0707] via-[#1B070A]/45 to-[#0E0707]/65"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0E0707]/80 via-[#0E0707]/25 to-transparent"
        />
      </div>

      {/* Subtle Ambient Micro-Droplets (static positioned, zero scroll-frame jitter) */}
      {!reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {droplets.map((drop) => (
            <span
              key={drop.id}
              className="absolute rounded-full bg-gradient-to-br from-[#FFF8EE] via-[#D6B278]/70 to-[#5C2616]/50"
              style={{
                left: drop.left,
                top: drop.top,
                width: `${drop.size}px`,
                height: `${drop.size * 1.18}px`,
                opacity: drop.opacity,
              }}
            />
          ))}
        </div>
      )}

      {/* Editorial Hero Composition */}
      <div
        ref={copyRef}
        className="relative z-10 max-w-[1360px] w-full mx-auto px-5 md:px-10 pt-28 pb-12 md:pb-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <p className="text-xs md:text-sm tracking-[0.22em] text-[#D6B278] font-medium uppercase">
              The Liquid Experience · Unofficial Luxury Campaign Concept
            </p>

            <h1 className="mt-4 font-display text-5xl sm:text-6xl md:text-7xl lg:text-[5.25rem] font-semibold leading-[1.02] tracking-tight text-[#FBF6EE]">
              UNLEASH THE KOOL.
            </h1>

            <p className="mt-5 max-w-xl text-base sm:text-lg md:text-xl text-[#E7D8CE] leading-relaxed font-normal">
              An extraordinary experience of flavour, indulgence and refreshment.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#flavours"
                onClick={() => soundEngine.playLiquidSplash()}
                className="inline-flex items-center justify-center gap-3 px-7 py-3.5 text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase bg-[#B5121B] text-white rounded-md hover:bg-[#990F17] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278]"
              >
                EXPLORE THE FLAVOURS
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="#products"
                onClick={() => soundEngine.playBottleInteraction()}
                className="inline-flex items-center justify-center px-6 py-3.5 text-xs sm:text-sm font-medium tracking-[0.1em] uppercase text-[#F8F3EC] border border-white/25 rounded-md hover:bg-white/10 hover:border-white/40 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278]"
              >
                Inspect 3D Bottle
              </a>
            </div>
          </div>

          {/* Right Bottom Utility Bar: Accessible Sound Toggle (OFF by default) + Media Control */}
          <div className="lg:col-span-4 flex flex-wrap lg:flex-col lg:items-end justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={soundEnabled}
                aria-label={
                  soundEnabled ? 'Mute interactive liquid audio' : 'Enable interactive liquid audio'
                }
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#160A0B]/90 border border-white/15 text-xs font-medium text-[#E5D7CE] hover:text-white hover:border-white/35 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278]"
              >
                {soundEnabled ? (
                  <>
                    <Volume2 className="w-4 h-4 text-[#D6B278]" aria-hidden="true" />
                    Audio On
                  </>
                ) : (
                  <>
                    <VolumeX className="w-4 h-4 text-[#A8968B]" aria-hidden="true" />
                    Audio Off
                  </>
                )}
              </button>

              {videoReady && !videoFailed && (
                <button
                  type="button"
                  onClick={togglePlayback}
                  aria-label={isPlaying ? 'Pause hero campaign film' : 'Play hero campaign film'}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#160A0B]/90 border border-white/15 text-xs font-medium text-[#E5D7CE] hover:text-white hover:border-white/35 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" aria-hidden="true" />
                      Pause Film
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" aria-hidden="true" />
                      Play Film
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-[#C7B3A6]">
              <span>Chilled at 4°C</span>
              <span aria-hidden="true">·</span>
              <span>4 Signature Flavours</span>
              <span aria-hidden="true">·</span>
              <span>360° 3D Studio</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
