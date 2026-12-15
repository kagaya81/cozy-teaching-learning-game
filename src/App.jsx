import React, { useEffect, useState } from 'react';
import AppearanceModal from './components/AppearanceModal.jsx';
import BookshelfModal from './components/BookshelfModal.jsx';
import DailyLoginModal from './components/DailyLoginModal.jsx';
import ModuleWorkspace from './components/ModuleWorkspace.jsx';
import PlotCanvas from './components/PlotCanvas.jsx';
import ShareBackupModal from './components/ShareBackupModal.jsx';
import ShopDrawer from './components/ShopDrawer.jsx';
import TopHud from './components/TopHud.jsx';
import TrophyCabinetModal from './components/TrophyCabinetModal.jsx';
import TrophyToast from './components/TrophyToast.jsx';
import VisitHud from './components/VisitHud.jsx';
import WardrobeModal from './components/WardrobeModal.jsx';
import { useGameStore } from './state/useGameStore.js';
import { decodeVisitSnapshot, extractVisitCodeFromLocation } from './utils/shareCode.js';

export default function App() {
  const { checkDailyLoginOnBoot, enterVisitMode } = useGameStore();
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

    const enteredVisit = syncVisitFromLocation();
    if (!enteredVisit) {
      checkDailyLoginOnBoot();
    }

    window.addEventListener('hashchange', syncVisitFromLocation);
    return () => window.removeEventListener('hashchange', syncVisitFromLocation);
  }, [checkDailyLoginOnBoot, enterVisitMode]);

  return (
    <div className="min-h-screen flex flex-col">
      <TopHud />
      <VisitHud onWaterSuccess={() => setWaterSplashTrigger((n) => n + 1)} />

      <main className="flex-1">
        <h1 className="sr-only">
          Cozy Cottage Studio — Built Environment Teaching & Learning Game
        </h1>
        <PlotCanvas waterSplashTrigger={waterSplashTrigger} />
      </main>

      {/* Interactive Modals & Drawers */}
      <BookshelfModal />
      <ModuleWorkspace />
      <WardrobeModal />
      <AppearanceModal />
      <DailyLoginModal />
      <TrophyCabinetModal />
      <ShopDrawer />
      <ShareBackupModal />

      {/* Non-blocking PS5-style Trophy & Action Toasts */}
      <TrophyToast />
    </div>
  );
}
