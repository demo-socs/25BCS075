import React, { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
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
import DailyRoutineScreen from './screens/DailyRoutineScreen';
import ProgressScreen from './screens/ProgressScreen';
import ParentDashboardScreen from './screens/ParentDashboardScreen';
import LearningReportScreen from './screens/LearningReportScreen';
import SettingsScreen from './screens/SettingsScreen';
import { LESSONS } from './data/lessons';

const ROOT_ROUTE = { screen: 'home', params: {} };

function AppShell() {
  const { confettiTrigger, activeBadge, dismissBadge } = useApp();
  const [history, setHistory] = useState([ROOT_ROUTE]);
  const [direction, setDirection] = useState('forward');
  const [navSeq, setNavSeq] = useState(0);
  const mainRef = useRef(null);

  const current = history[history.length - 1];
  const historyRef = useRef(history);
  const badgeRef = useRef(activeBadge);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    badgeRef.current = activeBadge;
  }, [activeBadge]);

  const scrollTop = () => {
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const navigate = useCallback((screen, params = {}, { resetStack = false } = {}) => {
    setDirection('forward');
    setNavSeq((s) => s + 1);
    setHistory((prev) => {
      const top = prev[prev.length - 1];
      if (!resetStack && top.screen === screen && JSON.stringify(top.params) === JSON.stringify(params)) {
        return prev;
      }
      if (resetStack || screen === 'home') {
        return screen === 'home' ? [ROOT_ROUTE] : [ROOT_ROUTE, { screen, params }];
      }
      return [...prev, { screen, params }];
    });
    if (typeof window !== 'undefined' && window.history?.pushState) {
      window.history.pushState({ screen, ts: Date.now() }, '');
    }
    scrollTop();
  }, []);

  const goBack = useCallback(() => {
    if (badgeRef.current) {
      dismissBadge();
      return true;
    }
    const stack = historyRef.current;
    if (stack.length > 1) {
      setDirection('back');
      setNavSeq((s) => s + 1);
      setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
      scrollTop();
      return true;
    }
    return false;
  }, [dismissBadge]);

  // Native Android hardware & gesture Back button integration via @capacitor/app
  useEffect(() => {
    let listenerHandle = null;
    if (Capacitor.isNativePlatform()) {
      CapApp.addListener('backButton', () => {
        const handled = goBack();
        if (!handled) {
          CapApp.exitApp();
        }
      })
        .then((handle) => {
          listenerHandle = handle;
        })
        .catch(() => {});
    }

    // Browser Back button parity on web
    const onPopState = () => {
      goBack();
    };
    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('popstate', onPopState);
      if (listenerHandle && typeof listenerHandle.remove === 'function') {
        listenerHandle.remove();
      }
    };
  }, [goBack]);

  const activeLesson =
    current.screen === 'lesson' && current.params?.lessonId
      ? LESSONS.find((l) => l.id === current.params.lessonId) || null
      : null;

  const canGoBack = history.length > 1;
  const hideBottomNav = current.screen === 'lesson';

  const handleSelectGame = (gameId) => {
    if (gameId) {
      navigate('challenges', { gameId });
    } else if (current.params?.gameId) {
      goBack();
    }
  };

  return (
    <div className="app-viewport">
      <PastelBackdrop />
      <div className="app-shell">
        <TopBar
          currentScreen={current.screen}
          titleOverride={activeLesson ? activeLesson.title : null}
          canGoBack={canGoBack}
          onBack={goBack}
          onOpenRewards={() => navigate('rewards')}
          onOpenSettings={() => navigate('settings')}
        />

        <main ref={mainRef} className={`app-content ${hideBottomNav ? 'no-nav' : ''}`}>
          <div
            key={`${current.screen}-${current.params?.lessonId || ''}-${current.params?.gameId || ''}-${navSeq}`}
            className={`page-transition ${direction === 'back' ? 'slide-back' : 'slide-forward'}`}
          >
            {current.screen === 'home' && (
              <HomeScreen
                onNavigate={navigate}
                onStartLesson={(lessonId) => navigate('lesson', { lessonId })}
                onStartGame={(gameId) => navigate('challenges', { gameId })}
              />
            )}

            {current.screen === 'learn' && (
              <LearnScreen onStartLesson={(lessonId) => navigate('lesson', { lessonId })} />
            )}

            {current.screen === 'lesson' && activeLesson && (
              <LessonPlayerScreen
                lesson={activeLesson}
                onClose={goBack}
                onSelectLesson={(lessonId) =>
                  setHistory((prev) => [
                    ...prev.slice(0, -1),
                    { screen: 'lesson', params: { lessonId } },
                  ])
                }
              />
            )}

            {current.screen === 'practice' && <SandboxScreen />}

            {current.screen === 'routine' && <DailyRoutineScreen onBack={goBack} />}

            {current.screen === 'challenges' && (
              <PlayScreen
                activeGame={current.params?.gameId || null}
                onSelectGame={handleSelectGame}
              />
            )}

            {current.screen === 'rewards' && (
              <ProgressScreen onNavigate={navigate} />
            )}

            {current.screen === 'parent' && (
              <ParentDashboardScreen onNavigate={navigate} />
            )}

            {current.screen === 'reports' && <LearningReportScreen />}

            {current.screen === 'settings' && (
              <SettingsScreen onNavigate={navigate} />
            )}
          </div>
        </main>

        {!hideBottomNav && (
          <BottomNav
            activeScreen={current.screen}
            onChange={(tab) => navigate(tab, {}, { resetStack: tab !== 'home' })}
          />
        )}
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
