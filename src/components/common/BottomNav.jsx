import React from 'react';
import { Home, BookOpen, Gamepad2, Compass, Award } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { playTap } from '../../utils/sound';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'learn', label: 'Learn', Icon: BookOpen },
  { id: 'play', label: 'Play', Icon: Gamepad2 },
  { id: 'sandbox', label: 'Lab', Icon: Compass },
  { id: 'progress', label: 'Awards', Icon: Award },
];

export default function BottomNav({ activeTab, onChange }) {
  const { state } = useApp();

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {NAV_ITEMS.map(({ id, label, Icon }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            className={`nav-item tab-${id} ${active ? 'active' : ''}`}
            onClick={() => {
              playTap(state.settings.sound);
              onChange(id);
            }}
            aria-current={active ? 'page' : undefined}
          >
            <span className="nav-item-icon">
              <Icon size={22} strokeWidth={active ? 2.7 : 2.2} />
            </span>
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
