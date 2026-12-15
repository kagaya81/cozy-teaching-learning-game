import React, { useEffect, useState } from 'react';
import AppearanceModal from './components/AppearanceModal.jsx';
import BotModal from './components/BotModal.jsx';
import BookshelfModal from './components/BookshelfModal.jsx';
import CharacterPicker from './components/CharacterPicker.jsx';
import DailyLoginModal from './components/DailyLoginModal.jsx';
import HostModal from './components/HostModal.jsx';
import ModuleWorkspace from './components/ModuleWorkspace.jsx';
import PlotCanvas from './components/PlotCanvas.jsx';
import ShareBackupModal from './components/ShareBackupModal.jsx';
import ShopDrawer from './components/ShopDrawer.jsx';
import TopHud, { Dock } from './components/TopHud.jsx';
import TrophyCabinetModal from './components/TrophyCabinetModal.jsx';
import TrophyToast from './components/TrophyToast.jsx';
import VisitHud from './components/VisitHud.jsx';
import WardrobeModal from './components/WardrobeModal.jsx';
import { PortraitStudio } from './components/three/character/Portrait.jsx';
import { useGameStore } from './state/useGameStore.js';
import { decodeVisitSnapshot, extractVisitCodeFromLocation } from './utils/shareCode.js';

export default function App() {
  const { checkDailyLoginOnBoot, enterVisitMode, startDay } = useGameStore();
  const [waterSplashTrigger, setWaterSplashTrigger] = useState(0);

  useEffect(() => {
    const syncVisitFromLocation = () => {
      const code = extractVisitCodeFromLocation();
      if (code) {
        const snapshot = decodeVisitSnapshot(code);
        if (snapshot) {
          enterVisitMode(snapshot);
          return true;
        }
      }
      return false;
    };

    startDay();
    // A tab left open overnight picks up the new day when the student returns to it.
    const onReturn = () => document.visibilityState === 'visible' && startDay();
    document.addEventListener('visibilitychange', onReturn);

    const enteredVisit = syncVisitFromLocation();
    if (!enteredVisit) {
      checkDailyLoginOnBoot();
    }

    window.addEventListener('hashchange', syncVisitFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncVisitFromLocation);
      document.removeEventListener('visibilitychange', onReturn);
    };
  }, [checkDailyLoginOnBoot, enterVisitMode, startDay]);

  return (
    <>
      <h1 className="sr-only">Cozy Cottage Studio</h1>
      <PlotCanvas waterSplashTrigger={waterSplashTrigger} />
      <TopHud />
      <Dock />
      <VisitHud onWaterSuccess={() => setWaterSplashTrigger((n) => n + 1)} />

      {/* Interactive Modals & Drawers */}
      <CharacterPicker />
      <BotModal />
      <HostModal />
      <BookshelfModal />
      <ModuleWorkspace />
      <WardrobeModal />
      <AppearanceModal />
      <DailyLoginModal />
      <TrophyCabinetModal />
      <ShopDrawer />
      <ShareBackupModal />

      {/* Non-blocking notices */}
      <TrophyToast />
      <PortraitStudio />
    </>
  );
}
