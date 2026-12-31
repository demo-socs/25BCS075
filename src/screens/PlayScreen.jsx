import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import SetClockGame from '../components/games/SetClockGame';
import ReadClockGame from '../components/games/ReadClockGame';
import MatchPairsGame from '../components/games/MatchPairsGame';
import RoutineMatchGame from '../components/games/RoutineMatchGame';
import OrderTimeGame from '../components/games/OrderTimeGame';
import DurationChallengeGame from '../components/games/DurationChallengeGame';
import MasterQuizGame from '../components/games/MasterQuizGame';
import ElapsedTimeGame from '../components/games/ElapsedTimeGame';
import ScreenBanner from '../components/common/ScreenBanner';
import { useApp } from '../context/AppContext';

const GAMES = [
  {
    id: 'master_quiz',
    title: '10-Question Time Quiz',
    desc: 'Test everything: clocks, routines & elapsed time!',
    emoji: '📝',
    tone: 'card-yellow',
    stars: '8–20',
  },
  {
    id: 'set_clock',
    title: 'Set the Clock',
    desc: 'Drag the hands to match the target time!',
    emoji: '🕰️',
    tone: 'card-pink',
    stars: '8–14',
  },
  {
    id: 'read_clock',
    title: 'Read the Clock',
    desc: 'Spot the right digital & word time fast.',
    emoji: '👀',
    tone: 'card-green',
    stars: '8–14',
  },
  {
    id: 'match_pairs',
    title: 'Match the Pair',
    desc: 'Pair up analog faces with digital twins.',
    emoji: '🃏',
    tone: 'card-blue',
    stars: '10',
  },
  {
    id: 'routines',
    title: 'Daily Routines',
    desc: 'Breakfast, school, dinner & bedtime clocks!',
    emoji: '🌞',
    tone: 'card-yellow',
    stars: '10',
  },
  {
    id: 'order_time',
    title: 'Order the Times',
    desc: 'Put clocks in order from earliest to latest!',
    emoji: '⏱️',
    tone: 'card-blue',
    stars: '12–16',
  },
  {
    id: 'elapsed',
    title: 'Before & After',
    desc: '15 & 30-min jumps with clock demos!',
    emoji: '🚀',
    tone: 'card-purple',
    stars: '10–15',
  },
  {
    id: 'duration',
    title: 'Elapsed Time',
    desc: 'How long between start & end clocks?',
    emoji: '⏳',
    tone: 'card-green',
    stars: '10–15',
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
          <span className="display" style={{ fontSize: 16.5, fontWeight: 700 }}>
            {meta?.emoji} {meta?.title}
          </span>
          <span className="chip pink">{difficulty.toUpperCase()}</span>
        </div>

        {activeGame === 'master_quiz' && <MasterQuizGame onExit={() => onSelectGame(null)} />}
        {activeGame === 'set_clock' && <SetClockGame difficulty={difficulty} onExit={() => onSelectGame(null)} />}
        {activeGame === 'read_clock' && <ReadClockGame difficulty={difficulty} onExit={() => onSelectGame(null)} />}
        {activeGame === 'match_pairs' && <MatchPairsGame difficulty={difficulty} onExit={() => onSelectGame(null)} />}
        {activeGame === 'routines' && <RoutineMatchGame onExit={() => onSelectGame(null)} />}
        {activeGame === 'order_time' && <OrderTimeGame difficulty={difficulty} onExit={() => onSelectGame(null)} />}
        {activeGame === 'duration' && <DurationChallengeGame difficulty={difficulty} onExit={() => onSelectGame(null)} />}
        {activeGame === 'elapsed' && <ElapsedTimeGame difficulty={difficulty} onExit={() => onSelectGame(null)} />}
      </div>
    );
  }

  return (
    <div className="stack animate-slide">
      <ScreenBanner
        tone="pink"
        pose="play"
        eyebrow="Mini-Games"
        title="Clock Arcade"
        subtitle="Play, laugh & win sparkling stars!"
      />

      {/* Difficulty selector */}
      <div className="card" style={{ padding: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#9288B0', marginBottom: 8, textAlign: 'center' }}>
          PICK YOUR LEVEL
        </div>
        <div className="segmented" role="group" aria-label="Difficulty level">
          {[
            { id: 'easy', label: '🌱 Easy' },
            { id: 'medium', label: '⭐ Medium' },
            { id: 'hard', label: '🚀 Hard' },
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
        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#635B80', marginTop: 8, textAlign: 'center' }}>
          {difficulty === 'easy' && 'Hours & half-past (:00, :30)'}
          {difficulty === 'medium' && 'Includes quarter hours (:00, :15, :30, :45)'}
          {difficulty === 'hard' && 'Every 5 minutes around the whole clock!'}
        </div>
      </div>

      <div className="stack">
        {GAMES.map((game) => {
          const wins = state.gameWins[game.id] || 0;
          return (
            <button
              key={game.id}
              className={`card ${game.tone}`}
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
                  width: 62,
                  height: 62,
                  borderRadius: 20,
                  background: '#FFFFFF',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 33,
                  flexShrink: 0,
                  boxShadow: '0 4px 0 rgba(59,51,85,0.08)',
                }}
              >
                {game.emoji}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="display" style={{ fontSize: 18, fontWeight: 700, color: '#3B3355' }}>{game.title}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#635B80', marginBottom: 6 }}>
                  {game.desc}
                </div>
                <div className="row" style={{ gap: 8 }}>
                  <span className="chip yellow" style={{ padding: '4px 10px', fontSize: 11.5 }}>
                    ⭐ +{game.stars}
                  </span>
                  {wins > 0 && (
                    <span className="chip green" style={{ padding: '4px 10px', fontSize: 11.5 }}>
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
