import React, { useEffect, useRef } from 'react';
import { HERO_MEDIA, STORY_CHAPTERS } from '../data/flavours';

export const StorySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const section = sectionRef.current;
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
        const el = sectionRef.current;
        const bg = backdropRef.current;
        if (!el || !bg) return;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const ratio = Math.max(-1, Math.min(1, (vh * 0.5 - rect.top) / vh));
        bg.style.transform = `translate3d(0, ${Math.round(ratio * 24)}px, 0) scale(1.06)`;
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
    <section
      id="story"
      ref={sectionRef}
      aria-label="Cinematic Brand Story"
      className="scroll-mt-16 relative w-full py-28 md:py-36 overflow-hidden border-t border-white/10 bg-[#0E0707]"
    >
      {/* Full-Width Parallax Cinematic Backdrop (zero React re-renders, integer-pixel transform) */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="absolute inset-0"
        style={{ transform: 'scale(1.06)' }}
      >
        <img
          src={HERO_MEDIA.kesarSplashBackdrop}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-28"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E0707] via-[#0E0707]/65 to-[#0E0707]" />
      </div>

      <div className="relative z-10 max-w-[1360px] mx-auto px-5 md:px-10">
        <div className="max-w-3xl">
          <p className="text-xs tracking-[0.22em] text-[#D6B278] uppercase font-medium">
            Our Story
          </p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl md:text-6xl font-semibold text-[#FBF6EE] leading-[1.06]">
            EVERY SIP HAS A STORY.
          </h2>
          <p className="mt-5 text-base sm:text-lg text-[#DFCFC5] leading-relaxed max-w-2xl">
            More than a chilled bottle—it is a sensory ritual sculpted in milk, flavour, and cold
            studio light. Designed to turn ordinary afternoons into memorable pauses.
          </p>
        </div>

        {/* Three Editorial Storytelling Chapters */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
          {STORY_CHAPTERS.map((chapter) => (
            <article
              key={chapter.index}
              className="rounded-xl bg-[#150B0C]/85 border border-white/10 p-7 md:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-[#D6B278]">
                  <span className="font-mono tabular-nums">{chapter.index}</span>
                  <span aria-hidden="true">·</span>
                  <span className="uppercase tracking-wider">{chapter.kicker}</span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-semibold text-[#FBF6EE] leading-snug">
                  {chapter.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#D8C8BE] leading-relaxed">
                  {chapter.body}
                </p>
              </div>
              <p className="mt-8 pt-4 border-t border-white/10 text-xs text-[#A8968B]">
                {chapter.atmosphere}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
