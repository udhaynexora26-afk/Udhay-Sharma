import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { FLAVOURS, HERO_MEDIA, type FlavourId, type FlavourProfile } from '../data/flavours';
import { soundEngine } from '../utils/audio';

interface FlavourUniverseSectionProps {
  activeFlavour: FlavourProfile;
  onSelectFlavour: (id: FlavourId) => void;
}

export const FlavourUniverseSection: React.FC<FlavourUniverseSectionProps> = ({
  activeFlavour,
  onSelectFlavour,
}) => {
  const [badamImageError, setBadamImageError] = useState(false);

  const handleSelect = (id: FlavourId) => {
    if (id === activeFlavour.id) return;
    soundEngine.playLiquidSplash();
    onSelectFlavour(id);
  };

  const spotlightImage =
    activeFlavour.id === 'badam' && !badamImageError
      ? HERO_MEDIA.badamReferenceImage
      : activeFlavour.ambientBackdrop;

  return (
    <section
      id="flavours"
      aria-label="Flavour Universe"
      data-testid="flavour-universe"
      data-active-flavour={activeFlavour.id}
      className="scroll-mt-16 relative w-full py-24 md:py-32 border-t border-white/10 transition-colors duration-700 overflow-hidden"
      style={{
        background: `radial-gradient(circle at 75% 22%, ${activeFlavour.palette.accent}24 0%, ${activeFlavour.palette.bgStart} 42%, ${activeFlavour.palette.bgEnd} 100%)`,
      }}
    >
      <div className="max-w-[1360px] mx-auto px-5 md:px-10">
        {/* Header Row + Interactive Flavour Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-xs tracking-[0.22em] text-[#D6B278] uppercase font-medium">
              Flavour Universe
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-[#FBF6EE] leading-tight">
              Four Worlds of Chilled Indulgence
            </h2>
          </div>

          {/* Interactive Flavour Selector Segmented Bar */}
          <div
            role="tablist"
            aria-label="Select Amul Kool Flavour"
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg bg-[#140A0B]/90 border border-white/10 self-start lg:self-auto"
          >
            {FLAVOURS.map((flavour) => {
              const selected = flavour.id === activeFlavour.id;
              return (
                <button
                  key={flavour.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => handleSelect(flavour.id)}
                  className={`px-4 py-2.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278] ${
                    selected
                      ? 'bg-[#FBF6EE] text-[#140A08] font-semibold'
                      : 'text-[#D8C8BE] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                    style={{ backgroundColor: flavour.palette.liquidHex }}
                    aria-hidden="true"
                  />
                  {flavour.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Flavour Cinematic Spotlight (2-column balanced split) */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Visual Environment Stage */}
          <div className="lg:col-span-7 relative rounded-xl overflow-hidden border border-white/10 bg-[#0A1426] min-h-[400px] md:min-h-[500px] group">
            {activeFlavour.id === 'badam' && !badamImageError ? (
              <>
                <img
                  src={HERO_MEDIA.refreshmentIceBackdrop}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-35 scale-105"
                />
                <img
                  key={spotlightImage}
                  src={spotlightImage}
                  alt={`Amul Kool ${activeFlavour.name} — ${activeFlavour.labelSubtitle}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setBadamImageError(true)}
                  className="relative z-[1] w-full h-full max-h-[520px] object-contain p-4 pb-16 transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </>
            ) : (
              <img
                key={spotlightImage}
                src={spotlightImage}
                alt={`Amul Kool ${activeFlavour.name} — ${activeFlavour.labelSubtitle}`}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
              />
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#0E0707]/90 via-transparent to-[#0E0707]/25"
            />

            {/* Floating Ingredient Sensory Notes along bottom edge (clean unboxed text) */}
            <div className="absolute inset-x-0 bottom-0 z-[3] p-6 md:p-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#E5D7CE]">
                {activeFlavour.floatingElements.map((item, idx) => (
                  <React.Fragment key={item}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-[#D6B278]">
                        ·
                      </span>
                    )}
                    <span>{item}</span>
                  </React.Fragment>
                ))}
              </div>
              <span className="text-xs font-mono text-[#D6B278]">{activeFlavour.servingNote}</span>
            </div>
          </div>

          {/* Editorial Narrative Column */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-xl bg-[#140A0B]/85 border border-white/10 p-7 md:p-10">
            <div>
              <p className="text-xs text-[#D6B278] tracking-wider uppercase font-medium">
                {activeFlavour.moodDescriptor}
              </p>

              <h3 className="mt-3 font-display text-4xl md:text-5xl font-semibold text-[#FBF6EE]">
                {activeFlavour.name}
              </h3>

              <p className="mt-2 font-display italic text-xl text-[#D6B278]">
                {activeFlavour.tagline}
              </p>

              <p className="mt-6 text-base text-[#D8C8BE] leading-relaxed">
                {activeFlavour.editorialCopy}
              </p>

              <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-[#A8968B]">Edition</p>
                  <p className="mt-1 text-sm font-medium text-[#FBF6EE]">
                    {activeFlavour.labelSubtitle}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#A8968B]">Serving Ritual</p>
                  <p className="mt-1 text-sm font-medium text-[#FBF6EE]">
                    {activeFlavour.servingNote}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <a
                href="#products"
                onClick={() => soundEngine.playBottleInteraction()}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-md text-xs font-semibold tracking-[0.12em] uppercase text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278]"
                style={{ backgroundColor: activeFlavour.palette.accent }}
              >
                Inspect {activeFlavour.name} in 3D
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* 4-Card Interactive Gallery Row (consistent field order & aspect ratio) */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FLAVOURS.map((flavour) => {
            const selected = flavour.id === activeFlavour.id;
            const thumbSrc =
              flavour.id === 'badam' && !badamImageError
                ? HERO_MEDIA.badamReferenceImage
                : flavour.ambientBackdrop;
            return (
              <button
                key={flavour.id}
                type="button"
                onClick={() => handleSelect(flavour.id)}
                className={`group text-left rounded-xl overflow-hidden border transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B278] ${
                  selected
                    ? 'border-[#D6B278] bg-[#1D0E10]'
                    : 'border-white/10 bg-[#140A0B]/70 hover:border-white/25'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#120809] relative">
                  <img
                    src={thumbSrc}
                    alt={`Amul Kool ${flavour.name} studio showcase`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (flavour.id === 'badam') setBadamImageError(true);
                    }}
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0E0707]/70 via-transparent to-transparent"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#C7B3A6]">{flavour.labelSubtitle}</p>
                  <p className="mt-1 font-display text-xl font-semibold text-[#FBF6EE]">
                    {flavour.name}
                  </p>
                  <p className="mt-2 text-xs text-[#B5A398] line-clamp-2 leading-relaxed">
                    {flavour.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
