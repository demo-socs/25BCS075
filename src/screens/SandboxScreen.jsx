import React, { useState } from 'react';
import { Volume2, Shuffle, RotateCcw, Clock, Sun, Moon } from 'lucide-react';
import AnalogClock from '../components/clock/AnalogClock';
import DigitalReadout from '../components/clock/DigitalReadout';
import ScreenBanner from '../components/common/ScreenBanner';
import { useApp } from '../context/AppContext';
import {
  addMinutes,
  from24Hour,
  getDayPart,
  getNowTime,
  randomTimeForDifficulty,
  timeToWords,
  to24Hour,
} from '../utils/timeHelpers';
import { speakTime, playTap } from '../utils/sound';

export default function SandboxScreen() {
  const { state, tr, recordSandboxTap, toggleSetting } = useApp();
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
    const total24 = to24Hour(time.hour, period) * 60 + time.minute + delta;
    const wrapped = ((total24 % 1440) + 1440) % 1440;
    const h24 = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    const { hour12, period: nextPeriod } = from24Hour(h24);
    setTime({ hour: hour12, minute: m });
    setPeriod(nextPeriod);
    void addMinutes;
  };

  const setRandom = () => {
    playTap(state.settings.sound);
    recordSandboxTap();
    setTime(randomTimeForDifficulty('hard'));
    setPeriod(Math.random() < 0.5 ? 'AM' : 'PM');
  };

  const resetClock = () => {
    playTap(state.settings.sound);
    recordSandboxTap();
    setTime({ hour: 12, minute: 0 });
    setPeriod('AM');
  };

  const togglePeriod = () => {
    setPeriod((p) => (p === 'AM' ? 'PM' : 'AM'));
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
      <ScreenBanner
        tone="green"
        pose={isNight ? 'sleepy' : 'lab'}
        eyebrow={tr('lab.eyebrow')}
        title={tr('lab.title')}
        subtitle={tr('lab.subtitle')}
      />

      {/* Dynamic Pastel Sky Panel */}
      <div className={`sky-panel ${dayPart.key}`} style={{ textAlign: 'center' }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span
            className="chip"
            style={{
              background: isNight ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.88)',
              color: isNight ? '#FDE047' : '#3B3355',
            }}
          >
            {dayPart.emoji} {dayPart.label}
          </span>
          <button
            className="chip"
            onClick={() => handleToggle(() => setPeriod((p) => (p === 'AM' ? 'PM' : 'AM')))}
            style={{
              background: period === 'AM' ? '#FDE047' : '#A78BFA',
              color: period === 'AM' ? '#78350F' : '#FFFFFF',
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
          onPeriodFlip={togglePeriod}
          snapStep={snapFive ? 5 : 1}
          showMinuteNumbers={showMinuteNumbers}
          showLabels={showLabels}
          showQuarters={showQuarters}
          darkMode={isNight}
          soundEnabled={state.settings.sound}
          hapticsEnabled={state.settings.haptics}
        />

        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <DigitalReadout
            hour={time.hour}
            minute={time.minute}
            period={period}
            showPeriod
            use24={state.settings.use24Hour}
          />
          <div className="display" style={{ fontSize: 19, fontWeight: 700 }}>
            “{timeToWords(time.hour, time.minute)}”
          </div>
          <button
            className="btn btn-amber btn-sm"
            onClick={() => {
              recordSandboxTap();
              speakTime(time.hour, time.minute, period, true);
            }}
          >
            <Volume2 size={17} /> {tr('lab.sayOutLoud')}
          </button>
        </div>
      </div>

      {/* Quick Time Jump Controls */}
      <div className="card card-blue" style={{ padding: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#0284C7', marginBottom: 10, textAlign: 'center' }}>
          {tr('lab.timeJumps')}
        </div>
        <div className="grid-3" style={{ marginBottom: 10 }}>
          <button className="btn btn-soft btn-sm" onClick={() => shiftMinutes(-15)}>−15m</button>
          <button className="btn btn-soft btn-sm" onClick={() => shiftMinutes(5)}>+5m</button>
          <button className="btn btn-soft btn-sm" onClick={() => shiftMinutes(15)}>+15m</button>
          <button className="btn btn-soft btn-sm" onClick={() => shiftMinutes(30)}>+30m</button>
          <button className="btn btn-soft btn-sm" onClick={() => shiftMinutes(60)}>+1 hr</button>
          <button className="btn btn-soft btn-sm" onClick={() => shiftMinutes(-60)}>−1 hr</button>
        </div>
        <div className="grid-2" style={{ marginBottom: 10 }}>
          <button className="btn btn-pink btn-sm" onClick={setRandom}>
            <Shuffle size={16} /> {tr('lab.randomTime')}
          </button>
          <button className="btn btn-soft btn-sm" onClick={resetClock}>
            <RotateCcw size={16} /> {tr('lab.resetClock')}
          </button>
        </div>
        <button className="btn btn-teal btn-sm btn-block" onClick={setRealNow}>
          <Clock size={16} /> {tr('lab.realTime')}
        </button>
      </div>

      {/* Helper Toggles */}
      <div className="card card-purple" style={{ padding: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#7C3AED', marginBottom: 10 }}>
          {tr('lab.helpers')}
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
