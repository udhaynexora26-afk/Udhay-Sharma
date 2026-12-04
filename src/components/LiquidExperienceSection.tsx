import React, { useCallback, useEffect, useRef, useState } from 'react';
import { HERO_MEDIA } from '../data/flavours';
import { computeLiquidTransition, type LiquidTransitionState } from '../utils/similarity';
import { soundEngine } from '../utils/audio';

const STAGES = [
  {
    id: 'milk' as const,
    index: '01',
    label: 'Pure Dairy Chill',
    progress: 0.12,
    headline: 'Creamy Milk Awakens',
    body: 'Silky, chilled milk rises in sweeping studio arcs—clean, crisp, and weightless before the first note of flavour enters the frame.',
  },
  {
    id: 'swirl' as const,
    index: '02',
    label: 'Kinetic Swirl',
    progress: 0.48,
    headline: 'The Ribbon Collision',
    body: 'Twin streams of cold white dairy and molten cocoa spiral together in mid-air, suspending glistening droplets in dramatic studio rim light.',
  },
  {
    id: 'chocolate' as const,
    index: '03',
    label: 'Bold Indulgence',
    progress: 0.88,
    headline: 'Velvet Chocolate Finish',
    body: 'The canvas deepens into rich cocoa obsidian and deep crimson reflections—delivering full-bodied richness chilled to crisp perfection.',
  },
];

export const LiquidExperienceSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const topWaveRef = useRef<SVGSVGElement | null>(null);
  const bottomWaveRef = useRef<SVGSVGElement | null>(null);
  const milkImgRef = useRef<HTMLImageElement | null>(null);
  const chocImgRef = useRef<HTMLImageElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const pctLabelRef = useRef<HTMLSpanElement | null>(null);

  const reducedMotionRef = useRef(false);
  const manualOverrideRef = useRef<number | null>(null);
  const lastPhaseRef = useRef<LiquidTransitionState['phase']>('milk');

  const [activePhase, setActivePhase] = useState<LiquidTransitionState['phase']>('milk');

  const applyVisualProgress = useCallback((progress: number) => {
    const liquid = computeLiquidTransition(progress);
    const reduced = reducedMotionRef.current;

    if (sectionRef.current) {
      const r = Math.round(38 - progress * 18);
      const g = Math.round(24 - progress * 14);
      const b = Math.round(20 - progress * 10);
      sectionRef.current.style.background = `linear-gradient(180deg, rgb(${r}, ${g}, ${b}) 0%, #0E0707 100%)`;
    }

    if (topWaveRef.current) {
      topWaveRef.current.style.opacity = (liquid.milkOpacity * 0.24).toFixed(3);
      topWaveRef.current.style.transform = reduced
        ? 'none'
        : `translate3d(${Math.round(-liquid.waveShiftX * 0.55)}px, 0, 0)`;
    }

    if (bottomWaveRef.current) {
      bottomWaveRef.current.style.opacity = (liquid.chocolateOpacity * 0.42).toFixed(3);
      bottomWaveRef.current.style.transform = reduced
        ? 'none'
        : `translate3d(${Math.round(liquid.waveShiftX * 0.5)}px, 0, 0)`;
    }

    if (milkImgRef.current) {
      milkImgRef.current.style.opacity = liquid.milkOpacity.toFixed(3);
      milkImgRef.current.style.transform = reduced
        ? 'none'
        : `scale(${liquid.bottleScale.toFixed(3)}) translate3d(0, ${Math.round(
            liquid.depthParallaxY * 0.35
          )}px, 0)`;
    }

    if (chocImgRef.current) {
      chocImgRef.current.style.opacity = liquid.chocolateOpacity.toFixed(3);
      const scaleVal = (1.06 - (liquid.bottleScale - 0.92) * 0.4).toFixed(3);
      chocImgRef.current.style.transform = reduced
        ? 'none'
        : `scale(${scaleVal}) translate3d(0, ${Math.round(-liquid.depthParallaxY * 0.3)}px, 0)`;
    }

    if (barFillRef.current) {
      barFillRef.current.style.transform = `scaleX(${Math.max(0.06, progress).toFixed(3)})`;
    }

    if (pctLabelRef.current) {
      pctLabelRef.current.textContent = `Flow ${Math.round(progress * 100)}%`;
    }

    if (liquid.phase !== lastPhaseRef.current) {
      lastPhaseRef.current = liquid.phase;
      setActivePhase(liquid.phase);
    }
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onMq = () => {
      reducedMotionRef.current = mq.matches;
    };
    mq.addEventListener('change', onMq);

    const section = sectionRef.current;
    if (!section) {
      return () => mq.removeEventListener('change', onMq);
    }

    let isVisible = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(section);

    // Paint initial state immediately
    applyVisualProgress(0.15);

    let raf = 0;
    const updateScroll = () => {
      if (!isVisible || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = sectionRef.current;
        if (!el) return;
        manualOverrideRef.current = null;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const total = Math.max(1, rect.height + vh * 0.4);
        const raw = (vh * 0.72 - rect.top) / total;
        const clamped = Math.max(0, Math.min(1, raw));
        applyVisualProgress(clamped);
      });
    };

    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mq.removeEventListener('change', onMq);
      window.removeEventListener('scroll', updateScroll);
    };
  }, [applyVisualProgress]);

  const activeStage = STAGES.find((s) => s.id === activePhase) ?? STAGES[0];

  const handleStageSelect = (progress: number) => {
    soundEngine.playLiquidSplash();
    manualOverrideRef.current = progress;
    applyVisualProgress(progress);
  };

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-label="The Liquid Experience"
      data-testid="liquid-experience"
      data-phase={activePhase}
      className="scroll-mt-16 relative w-full py-24 md:py-32 overflow-hidden border-t border-white/10"
      style={{
        background: 'linear-gradient(180deg, rgb(35, 22, 18) 0%, #0E0707 100%)',
      }}
    >
      {/* Layered Scroll-Driven Liquid Wave SVG (direct DOM ref transforms, zero competing CSS transitions) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg
          ref={topWaveRef}
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="absolute top-0 left-0 w-[115%] h-48 md:h-64"
          style={{ opacity: 0.24 }}
        >
          <path
            fill="#FBF6EE"
            d="M0,128L60,138.7C120,149,240,171,360,154.7C480,139,600,85,720,90.7C840,96,960,160,1080,176C1200,192,1320,160,1380,144L1440,128L1440,0L0,0Z"
          />
        </svg>

        <svg
          ref={bottomWaveRef}
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-[115%] h-52 md:h-72"
          style={{ opacity: 0.06 }}
        >
          <path
            fill="#4A2113"
            d="M0,224L60,197.3C120,171,240,117,360,122.7C480,128,600,192,720,213.3C840,235,960,213,1080,181.3C1200,149,1320,107,1380,85.3L1440,64L1440,320L0,320Z"
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-[1360px] mx-auto px-5 md:px-10">
        {/* Section Editorial Header */}
        <div className="max-w-2xl">
          <p className="text-xs tracking-[0.22em] text-[#D6B278] uppercase font-medium">
            The Liquid Experience
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-[#FBF6EE] leading-tight">
            From Chilled Milk to Velvet Cocoa
          </h2>
          <p className="mt-4 text-base text-[#D8C8BE] leading-relaxed">
            As you move through the studio, pure creamy refreshment folds seamlessly into molten
            chocolate depth—layered in foreground and background motion.
          </p>
        </div>

        {/* 2-Column Balanced Editorial Split (items-stretch) */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left: Layered Depth Media Frame */}
          <div className="lg:col-span-7 relative rounded-xl overflow-hidden border border-white/10 bg-[#150A0A] min-h-[380px] md:min-h-[460px]">
            {/* Background layer: Pure milk & ice (no competing CSS transition-opacity during RAF scroll) */}
            <img
              ref={milkImgRef}
              src={HERO_MEDIA.refreshmentIceBackdrop}
              alt="Chilled white milk wave plunging through cold studio mist"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
              style={{ opacity: 1 }}
            />

            {/* Foreground transitioning layer: Chocolate & Crimson liquid ribbons */}
            <img
              ref={chocImgRef}
              src={HERO_MEDIA.crimsonLiquidBackdrop}
              alt="Flowing dark chocolate ribbons intertwining with creamy milk"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
              style={{ opacity: 0.15 }}
            />

            {/* Bottom Scrim & Active Stage Readout */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0E0707]/95 via-[#0E0707]/60 to-transparent p-6 md:p-8">
              <div className="flex items-center gap-2 text-xs text-[#D6B278] font-mono tabular-nums">
                <span>Stage {activeStage.index}</span>
                <span aria-hidden="true">/</span>
                <span>03</span>
                <span aria-hidden="true">·</span>
                <span className="font-sans text-[#E5D7CE]">{activeStage.label}</span>
              </div>
              <h3 className="mt-2 font-display text-2xl md:text-3xl font-semibold text-[#FBF6EE]">
                {activeStage.headline}
              </h3>
              <p className="mt-2 text-sm text-[#D8C8BE] max-w-lg leading-relaxed">
                {activeStage.body}
              </p>
            </div>
          </div>

          {/* Right: Interactive Stage Selector & Editorial Rhythm */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="divide-y divide-white/10 border-y border-white/10">
              {STAGES.map((stage) => {
                const isActive = stage.id === activePhase;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => handleStageSelect(stage.progress)}
                    aria-pressed={isActive}
                    className={`w-full text-left py-6 px-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278] ${
                      isActive ? 'bg-white/[0.05]' : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <span
                        className={`font-display text-xl font-semibold transition-colors ${
                          isActive ? 'text-[#FBF6EE]' : 'text-[#B5A398]'
                        }`}
                      >
                        {stage.index}. {stage.label}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#D6B278]">
                        {Math.round(stage.progress * 100)}%
                      </span>
                    </div>
                    <p
                      className={`mt-2 text-sm leading-relaxed transition-colors ${
                        isActive ? 'text-[#E5D7CE]' : 'text-[#9A887E]'
                      }`}
                    >
                      {stage.body}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Subtle Linear Liquid Progress Bar */}
            <div>
              <div className="flex items-center justify-between text-xs text-[#C7B3A6] mb-2">
                <span>Dairy White</span>
                <span ref={pctLabelRef} className="font-mono tabular-nums text-[#D6B278]">
                  Flow 15%
                </span>
                <span>Dark Cocoa</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  ref={barFillRef}
                  className="h-full rounded-full bg-gradient-to-r from-[#FBF6EE] via-[#C9885B] to-[#B5121B] origin-left"
                  style={{ transform: 'scaleX(0.15)' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
