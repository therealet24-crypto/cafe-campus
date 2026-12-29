import React, { useState } from 'react';
import { CampusProvider } from './context/CampusContext';
import { AppShell, MainTab } from './components/layout/AppShell';
import { CBTLHomePage } from './components/home/CBTLHomePage';
import { BaristaMamaGame } from './components/barista-mama/BaristaMamaGame';
import { CafeHandbook, HandbookTab } from './components/handbook/CafeHandbook';
import { CampusHub } from './components/campus-hub/CampusHub';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [handbookSubTab, setHandbookSubTab] = useState<HandbookTab>('quests');
  const [preselectedItemId, setPreselectedItemId] = useState<string | null>(null);

  const handleJumpToCraftItem = (itemId?: string) => {
    if (itemId) setPreselectedItemId(itemId);
    setActiveTab('barista');
  };

  const handleJumpToHandbook = (subTab: HandbookTab = 'quests') => {
    setHandbookSubTab(subTab);
    setActiveTab('handbook');
  };

  return (
    <CampusProvider>
      <AppShell activeTab={activeTab} onSelectTab={setActiveTab}>
        {activeTab === 'home' && (
          <CBTLHomePage
            onGoBarista={handleJumpToCraftItem}
            onGoHandbook={handleJumpToHandbook}
            onGoCampusHub={() => setActiveTab('hub')}
          />
        )}
        {activeTab === 'barista' && (
          <BaristaMamaGame
            preselectedItemId={preselectedItemId}
            onClearPreselected={() => setPreselectedItemId(null)}
          />
        )}
        {activeTab === 'handbook' && (
          <CafeHandbook
            initialTab={handbookSubTab}
            onJumpToCraftItem={handleJumpToCraftItem}
          />
        )}
        {activeTab === 'hub' && (
          <CampusHub onJumpToBarista={handleJumpToCraftItem} />
        )}
      </AppShell>
    </CampusProvider>
  );
};

export default App;
