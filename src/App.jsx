import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import TopBar from './components/common/TopBar';
import BottomNav from './components/common/BottomNav';
import PastelBackdrop from './components/common/PastelBackdrop';
import ConfettiBurst from './components/common/ConfettiBurst';
import BadgeModal from './components/common/BadgeModal';
import HomeScreen from './screens/HomeScreen';
import LearnScreen from './screens/LearnScreen';
import LessonPlayerScreen from './screens/LessonPlayerScreen';
import PlayScreen from './screens/PlayScreen';
import SandboxScreen from './screens/SandboxScreen';
import ProgressScreen from './screens/ProgressScreen';
import { LESSONS } from './data/lessons';

function AppShell() {
  const { confettiTrigger, activeBadge, dismissBadge } = useApp();
  const [activeTab, setActiveTab] = useState('home');
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [activeGame, setActiveGame] = useState(null);

  const activeLesson = activeLessonId
    ? LESSONS.find((l) => l.id === activeLessonId) || null
    : null;

  const openTab = (tab) => {
    setActiveLessonId(null);
    if (tab !== 'play') setActiveGame(null);
    setActiveTab(tab);
  };

  const startLesson = (lessonId) => {
    setActiveGame(null);
    setActiveLessonId(lessonId);
  };

  const startGame = (gameId) => {
    setActiveLessonId(null);
    setActiveTab('play');
    setActiveGame(gameId);
  };

  const hideBottomNav = Boolean(activeLesson);

  return (
    <div className="app-viewport">
      <PastelBackdrop />
      <div className="app-shell">
        <TopBar onProfileClick={() => openTab('progress')} />

        <main className={`app-content ${hideBottomNav ? 'no-nav' : ''}`}>
          {activeLesson ? (
            <LessonPlayerScreen
              lesson={activeLesson}
              onClose={() => setActiveLessonId(null)}
            />
          ) : (
            <>
              {activeTab === 'home' && (
                <HomeScreen
                  onOpenTab={openTab}
                  onStartLesson={startLesson}
                  onStartGame={startGame}
                />
              )}
              {activeTab === 'learn' && <LearnScreen onStartLesson={startLesson} />}
              {activeTab === 'play' && (
                <PlayScreen activeGame={activeGame} onSelectGame={setActiveGame} />
              )}
              {activeTab === 'sandbox' && <SandboxScreen />}
              {activeTab === 'progress' && <ProgressScreen />}
            </>
          )}
        </main>

        {!hideBottomNav && <BottomNav activeTab={activeTab} onChange={openTab} />}
      </div>

      <ConfettiBurst trigger={confettiTrigger} />
      <BadgeModal badge={activeBadge} onClose={dismissBadge} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
