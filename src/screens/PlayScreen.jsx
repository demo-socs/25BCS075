import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import SetClockGame from '../components/games/SetClockGame';
import ReadClockGame from '../components/games/ReadClockGame';
import MatchPairsGame from '../components/games/MatchPairsGame';
import RoutineGame from '../components/games/RoutineGame';
import ElapsedTimeGame from '../components/games/ElapsedTimeGame';
import { useApp } from '../context/AppContext';

const GAMES = [
  {
    id: 'set_clock',
    title: 'Set the Clock',
    desc: 'Drag the hands to match the target time!',
    emoji: '🕰️',
    color: '#FF5D5D',
    bg: '#FFEAEA',
    stars: '8–14',
  },
  {
    id: 'read_clock',
    title: 'Read the Clock',
    desc: 'Spot the right digital & word time fast.',
    emoji: '👀',
    color: '#00A896',
    bg: '#E0F7F4',
    stars: '8–14',
  },
  {
    id: 'match_pairs',
    title: 'Match the Pair',
    desc: 'Pair up analog faces with digital twins.',
    emoji: '🃏',
    color: '#FF6B9D',
    bg: '#FFEBF2',
    stars: '10',
  },
  {
    id: 'routines',
    title: 'Daily Routines',
    desc: 'Breakfast, school, dinner & bedtime clocks!',
    emoji: '🌞',
    color: '#FFB703',
    bg: '#FFF3D1',
    stars: '10',
  },
  {
    id: 'elapsed',
    title: 'Time Travel',
    desc: 'Jump ahead 15, 30, or 60 minutes!',
    emoji: '🚀',
    color: '#7B61FF',
    bg: '#F1EDFF',
    stars: '12',
  },
];

export default function PlayScreen({ activeGame, onSelectGame }) {
  const { state } = useApp();
  const [difficulty, setDifficulty] = useState('easy');

  if (activeGame) {
    const meta = GAMES.find((g) => g.id === activeGame);
    return (
      <div className="stack animate-slide">
        <div className="row-between">
          <button className="btn btn-soft btn-sm" onClick={() => onSelectGame(null)}>
            <ArrowLeft size={16} /> Games
          </button>
          <span className="display" style={{ fontSize: 16, fontWeight: 700 }}>
            {meta?.emoji} {meta?.title}
          </span>
          <span className="chip">{difficulty.toUpperCase()}</span>
        </div>

        {activeGame === 'set_clock' && <SetClockGame difficulty={difficulty} onExit={() => onSelectGame(null)} />}
        {activeGame === 'read_clock' && <ReadClockGame difficulty={difficulty} onExit={() => onSelectGame(null)} />}
        {activeGame === 'match_pairs' && <MatchPairsGame difficulty={difficulty} onExit={() => onSelectGame(null)} />}
        {activeGame === 'routines' && <RoutineGame onExit={() => onSelectGame(null)} />}
        {activeGame === 'elapsed' && <ElapsedTimeGame difficulty={difficulty} onExit={() => onSelectGame(null)} />}
      </div>
    );
  }

  return (
    <div className="stack animate-slide">
      <div>
        <h1 className="screen-heading">Clock Arcade</h1>
        <p className="screen-sub" style={{ marginBottom: 12 }}>
          Pick your level and play to earn shiny stars!
        </p>
      </div>

      {/* Difficulty selector */}
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#8C92AC', marginBottom: 8, textAlign: 'center' }}>
          DIFFICULTY LEVEL
        </div>
        <div className="segmented" role="group" aria-label="Difficulty level">
          {[
            { id: 'easy', label: '🌱 Easy' },
            { id: 'medium', label: '⭐ Medium' },
            { id: 'hard', label: '🔥 Hard' },
          ].map((lvl) => (
            <button
              key={lvl.id}
              className={`segmented-btn ${difficulty === lvl.id ? 'active' : ''}`}
              onClick={() => setDifficulty(lvl.id)}
            >
              {lvl.label}
            </button>
          ))}
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#8C92AC', marginTop: 8, textAlign: 'center' }}>
          {difficulty === 'easy' && "Hours & half-past (:00, :30)"}
          {difficulty === 'medium' && "Includes quarter hours (:00, :15, :30, :45)"}
          {difficulty === 'hard' && "Every 5 minutes around the whole clock!"}
        </div>
      </div>

      <div className="stack">
        {GAMES.map((game) => {
          const wins = state.gameWins[game.id] || 0;
          return (
            <button
              key={game.id}
              className="card"
              onClick={() => onSelectGame(game.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 18,
                  background: game.bg,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 30,
                  flexShrink: 0,
                }}
              >
                {game.emoji}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="display" style={{ fontSize: 17, fontWeight: 700 }}>{game.title}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#5A5F7A', marginBottom: 4 }}>
                  {game.desc}
                </div>
                <div className="row" style={{ gap: 8 }}>
                  <span className="chip amber" style={{ padding: '3px 9px', fontSize: 11 }}>
                    ⭐ +{game.stars}
                  </span>
                  {wins > 0 && (
                    <span className="chip green" style={{ padding: '3px 9px', fontSize: 11 }}>
                      Won {wins}×
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
