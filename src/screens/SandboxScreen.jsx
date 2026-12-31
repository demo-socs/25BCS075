import React, { useState } from 'react';
import { Volume2, Shuffle, Clock, Sun, Moon } from 'lucide-react';
import AnalogClock from '../components/clock/AnalogClock';
import DigitalReadout from '../components/clock/DigitalReadout';
import { useApp } from '../context/AppContext';
import {
  addMinutes,
  getDayPart,
  getNowTime,
  randomTimeForDifficulty,
  timeToWords,
} from '../utils/timeHelpers';
import { speakTime, playTap } from '../utils/sound';

export default function SandboxScreen() {
  const { state, recordSandboxTap, toggleSetting } = useApp();
  const [time, setTime] = useState({ hour: 10, minute: 10 });
  const [period, setPeriod] = useState('AM');
  const [showMinuteNumbers, setShowMinuteNumbers] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showQuarters, setShowQuarters] = useState(false);
  const [snapFive, setSnapFive] = useState(true);

  const dayPart = getDayPart(time.hour, period);
  const isNight = dayPart.key === 'night';

  const handleToggle = (fn) => {
    playTap(state.settings.sound);
    recordSandboxTap();
    fn();
  };

  const shiftMinutes = (delta) => {
    playTap(state.settings.sound);
    recordSandboxTap();
    setTime((prev) => addMinutes(prev.hour, prev.minute, delta));
  };

  const setRandom = () => {
    playTap(state.settings.sound);
    recordSandboxTap();
    setTime(randomTimeForDifficulty('hard'));
    setPeriod(Math.random() < 0.5 ? 'AM' : 'PM');
  };

  const setRealNow = () => {
    playTap(state.settings.sound);
    recordSandboxTap();
    const now = getNowTime();
    setTime({ hour: now.hour, minute: now.minute });
    setPeriod(now.period);
  };

  return (
    <div className="stack animate-slide">
      <div>
        <h1 className="screen-heading">Clock Lab</h1>
        <p className="screen-sub" style={{ marginBottom: 8 }}>
          Spin the hands freely, hear the time & discover patterns!
        </p>
      </div>

      {/* Dynamic Sky Panel */}
      <div className={`sky-panel ${dayPart.key}`} style={{ textAlign: 'center', boxShadow: '0 8px 24px rgba(43,45,66,0.09)' }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span
            className="chip"
            style={{
              background: isNight ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.8)',
              color: isNight ? '#FFD166' : '#2B2D42',
            }}
          >
            {dayPart.emoji} {dayPart.label}
          </span>
          <button
            className="chip"
            onClick={() => handleToggle(() => setPeriod((p) => (p === 'AM' ? 'PM' : 'AM')))}
            style={{
              background: period === 'AM' ? '#FFB703' : '#4A6CF7',
              color: period === 'AM' ? '#4A2D00' : '#FFFFFF',
            }}
          >
            {period === 'AM' ? <Sun size={13} /> : <Moon size={13} />} {period}
          </button>
        </div>

        <AnalogClock
          hour={time.hour}
          minute={time.minute}
          size={268}
          interactive
          onChange={setTime}
          snapStep={snapFive ? 5 : 1}
          showMinuteNumbers={showMinuteNumbers}
          showLabels={showLabels}
          showQuarters={showQuarters}
          darkMode={isNight}
          soundEnabled={state.settings.sound}
          hapticsEnabled={state.settings.haptics}
        />

        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <DigitalReadout
            hour={time.hour}
            minute={time.minute}
            period={period}
            showPeriod
            use24={state.settings.use24Hour}
          />
          <div className="display" style={{ fontSize: 18, fontWeight: 600 }}>
            “{timeToWords(time.hour, time.minute)}”
          </div>
          <button
            className="btn btn-amber btn-sm"
            onClick={() => {
              recordSandboxTap();
              speakTime(time.hour, time.minute, period, true);
            }}
          >
            <Volume2 size={16} /> Say It Out Loud
          </button>
        </div>
      </div>

      {/* Quick Time Jump Controls */}
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#8C92AC', marginBottom: 8, textAlign: 'center' }}>
          TIME JUMP BUTTONS
        </div>
        <div className="grid-3" style={{ marginBottom: 8 }}>
          <button className="btn btn-soft btn-sm" onClick={() => shiftMinutes(-15)}>−15m</button>
          <button className="btn btn-soft btn-sm" onClick={() => shiftMinutes(5)}>+5m</button>
          <button className="btn btn-soft btn-sm" onClick={() => shiftMinutes(15)}>+15m</button>
          <button className="btn btn-soft btn-sm" onClick={() => shiftMinutes(30)}>+30m</button>
          <button className="btn btn-soft btn-sm" onClick={() => shiftMinutes(60)}>+1 hr</button>
          <button className="btn btn-soft btn-sm" onClick={() => shiftMinutes(-60)}>−1 hr</button>
        </div>
        <div className="grid-2">
          <button className="btn btn-teal btn-sm" onClick={setRealNow}>
            <Clock size={15} /> Real Time Now
          </button>
          <button className="btn btn-primary btn-sm" onClick={setRandom}>
            <Shuffle size={15} /> Random Time
          </button>
        </div>
      </div>

      {/* Helper Toggles */}
      <div className="card" style={{ padding: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#8C92AC', marginBottom: 10 }}>
          LEARNING HELPERS
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          <button
            className={`toggle-chip ${showMinuteNumbers ? 'on teal' : ''}`}
            onClick={() => handleToggle(() => setShowMinuteNumbers((v) => !v))}
          >
            05–55 Ring
          </button>
          <button
            className={`toggle-chip ${showLabels ? 'on' : ''}`}
            onClick={() => handleToggle(() => setShowLabels((v) => !v))}
          >
            Hand Labels
          </button>
          <button
            className={`toggle-chip ${showQuarters ? 'on amber' : ''}`}
            onClick={() => handleToggle(() => setShowQuarters((v) => !v))}
          >
            Pizza Quarters
          </button>
          <button
            className={`toggle-chip ${snapFive ? 'on' : ''}`}
            onClick={() => handleToggle(() => setSnapFive((v) => !v))}
          >
            {snapFive ? 'Snap: 5 min' : 'Snap: 1 min'}
          </button>
          <button
            className={`toggle-chip ${state.settings.use24Hour ? 'on teal' : ''}`}
            onClick={() => handleToggle(() => toggleSetting('use24Hour'))}
          >
            {state.settings.use24Hour ? '24-Hour Mode' : '12-Hour Mode'}
          </button>
        </div>
      </div>
    </div>
  );
}
