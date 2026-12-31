import React from 'react';
import { Home, BookOpen, Compass, Gamepad2, Award } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { playTap } from '../../utils/sound';

const NAV_ITEMS = [
  { id: 'home', labelKey: 'nav.home', Icon: Home },
  { id: 'learn', labelKey: 'nav.learn', Icon: BookOpen },
  { id: 'practice', labelKey: 'nav.practice', Icon: Compass },
  { id: 'challenges', labelKey: 'nav.games', Icon: Gamepad2 },
  { id: 'rewards', labelKey: 'nav.rewards', Icon: Award },
];

export default function BottomNav({ activeScreen, onChange }) {
  const { state, tr } = useApp();

  // Map sub-screens to their closest primary tab for clear visual feedback
  const tabKey =
    activeScreen === 'lesson'
      ? 'learn'
      : activeScreen === 'routine'
        ? 'home'
        : activeScreen === 'parent' || activeScreen === 'reports' || activeScreen === 'settings'
          ? 'rewards'
          : activeScreen;

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {NAV_ITEMS.map(({ id, labelKey, Icon }) => {
        const active = tabKey === id;
        const cssClass = id === 'practice' ? 'sandbox' : id === 'challenges' ? 'play' : id === 'rewards' ? 'progress' : id;
        return (
          <button
            key={id}
            className={`nav-item tab-${cssClass} ${active ? 'active' : ''}`}
            onClick={() => {
              playTap(state.settings.sound);
              onChange(id);
            }}
            aria-current={active ? 'page' : undefined}
          >
            <span className="nav-item-icon">
              <Icon size={22} strokeWidth={active ? 2.7 : 2.2} />
            </span>
            <span>{tr(labelKey)}</span>
          </button>
        );
      })}
    </nav>
  );
}
