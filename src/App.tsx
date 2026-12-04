import { useMemo, useState } from 'react';
import { FLAVOURS, type FlavourId } from './data/flavours';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { LiquidExperienceSection } from './components/LiquidExperienceSection';
import { FlavourUniverseSection } from './components/FlavourUniverseSection';
import { Bottle3DShowcase } from './components/Bottle3DShowcase';
import { StorySection } from './components/StorySection';
import { RefreshmentAndFinaleSection } from './components/RefreshmentAndFinaleSection';
import { soundEngine } from './utils/audio';

export default function App() {
  const [activeFlavourId, setActiveFlavourId] = useState<FlavourId>('chocolate');
  const [soundEnabled, setSoundEnabled] = useState(false);

  const activeFlavour = useMemo(
    () => FLAVOURS.find((f) => f.id === activeFlavourId) ?? FLAVOURS[0],
    [activeFlavourId]
  );

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(soundEngine.setEnabled(next));
  };

  return (
    <div className="min-h-screen bg-[#0E0707] text-[#F8F3EC]">
      <Navbar />
      <main>
        <HeroSection soundEnabled={soundEnabled} onToggleSound={handleToggleSound} />
        <LiquidExperienceSection />
        <FlavourUniverseSection
          activeFlavour={activeFlavour}
          onSelectFlavour={setActiveFlavourId}
        />
        <Bottle3DShowcase activeFlavour={activeFlavour} onSelectFlavour={setActiveFlavourId} />
        <StorySection />
        <RefreshmentAndFinaleSection onSelectFlavour={setActiveFlavourId} />
      </main>
    </div>
  );
}
