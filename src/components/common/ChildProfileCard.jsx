import React, { useEffect, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { AVATARS } from '../../data/avatars';
import { AGE_GROUPS, LANGUAGES, getLocalizedWelcome } from '../../data/profileOptions';
import { playCorrect, playTap } from '../../utils/sound';
import { hapticSuccess } from '../../utils/haptics';

/**
 * Editable Child Profile card — works 100% locally with zero login or registration.
 * Allows parents to set/edit nickname, avatar, age group, and preferred language.
 */
export default function ChildProfileCard({ profile, soundEnabled = true, hapticsEnabled = true, onSave }) {
  const [nickname, setNickname] = useState(profile.name || 'Explorer');
  const [avatarId, setAvatarId] = useState(profile.avatarId || 'fox');
  const [ageGroup, setAgeGroup] = useState(profile.ageGroup || '6-8');
  const [language, setLanguage] = useState(profile.language || 'en');
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setNickname(profile.name || 'Explorer');
    setAvatarId(profile.avatarId || 'fox');
    setAgeGroup(profile.ageGroup || '6-8');
    setLanguage(profile.language || 'en');
  }, [profile]);

  const previewWelcome = getLocalizedWelcome(language);
  const displayName = nickname.trim() || 'Explorer';
  const selectedAvatar = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = nickname.trim().slice(0, 18) || 'Explorer';
    onSave({
      name: cleanName,
      avatarId,
      ageGroup,
      language,
    });
    playCorrect(soundEnabled);
    hapticSuccess(hapticsEnabled);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  return (
    <form onSubmit={handleSubmit} className="card card-purple stack" style={{ gap: 14 }}>
      <div className="row-between">
        <div className="display" style={{ fontSize: 17, fontWeight: 700, color: '#4C1D95' }}>
          Child Profile
        </div>
        <span className="chip green" style={{ fontSize: 11, padding: '3px 9px' }}>
          No login needed
        </span>
      </div>

      {/* Live Personalized Welcome Preview */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '12px 14px',
          borderRadius: 20,
          background: 'linear-gradient(135deg, #E0F2FE 0%, #FEF9C3 100%)',
          border: '2px solid #FFFFFF',
        }}
      >
        <div
          style={{
            width: 50,
            height: 50,
            borderRadius: 16,
            background: selectedAvatar.color,
            display: 'grid',
            placeItems: 'center',
            fontSize: 28,
            flexShrink: 0,
            border: '2.5px solid #FFFFFF',
          }}
        >
          {selectedAvatar.emoji}
        </div>
        <div style={{ minWidth: 0 }}>
          <div className="display" style={{ fontSize: 15.5, fontWeight: 700, color: '#3B3355' }}>
            {previewWelcome.greeting}, {displayName}!
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#635B80' }}>
            {previewWelcome.tagline}
          </div>
        </div>
      </div>

      {/* Nickname Input */}
      <div>
        <label
          htmlFor="child-nickname-input"
          style={{ display: 'block', fontSize: 12, fontWeight: 800, color: '#6D28D9', marginBottom: 6 }}
        >
          CHILD’S NICKNAME
        </label>
        <input
          id="child-nickname-input"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          maxLength={18}
          placeholder="e.g., Maya, Aarav, Leo"
          style={{
            width: '100%',
            padding: '12px 14px',
            borderRadius: 16,
            border: '2.5px solid #DDD6FE',
            background: '#FFFFFF',
            fontFamily: 'Fredoka, sans-serif',
            fontSize: 16,
            color: '#3B3355',
            outline: 'none',
          }}
        />
      </div>

      {/* Avatar Picker */}
      <div>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#6D28D9', marginBottom: 6 }}>
          FAVORITE BUDDY
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          {AVATARS.map((a) => {
            const active = a.id === avatarId;
            return (
              <button
                type="button"
                key={a.id}
                onClick={() => {
                  playTap(soundEnabled);
                  setAvatarId(a.id);
                }}
                aria-label={`Choose ${a.name}`}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 14,
                  fontSize: 22,
                  background: active ? a.color : '#FFFFFF',
                  border: active ? '3px solid #3B3355' : '2px solid #EDE6F9',
                  transform: active ? 'scale(1.1)' : 'none',
                  transition: 'all 0.15s cubic-bezier(0.34,1.56,0.64,1)',
                }}
              >
                {a.emoji}
              </button>
            );
          })}
        </div>
      </div>

      {/* Age Group Picker */}
      <div>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#6D28D9', marginBottom: 6 }}>
          AGE GROUP
        </div>
        <div className="grid-3" style={{ gap: 8 }}>
          {AGE_GROUPS.map((group) => {
            const active = group.id === ageGroup;
            return (
              <button
                type="button"
                key={group.id}
                onClick={() => {
                  playTap(soundEnabled);
                  setAgeGroup(group.id);
                }}
                style={{
                  padding: '10px 6px',
                  borderRadius: 16,
                  border: `2.5px solid ${active ? '#7C3AED' : '#EDE6F9'}`,
                  background: active ? '#EDE9FE' : '#FFFFFF',
                  textAlign: 'center',
                  boxShadow: active ? '0 3px 0 #C4B5FD' : '0 2px 0 #EDE6F9',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ fontSize: 22, lineHeight: 1.1 }}>{group.emoji}</div>
                <div className="display" style={{ fontSize: 13.5, fontWeight: 700, color: active ? '#4C1D95' : '#3B3355', marginTop: 2 }}>
                  {group.label}
                </div>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#635B80' }}>
                  {group.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preferred Language Picker */}
      <div>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#6D28D9', marginBottom: 6 }}>
          PREFERRED LANGUAGE
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {LANGUAGES.map((lang) => {
            const active = lang.id === language;
            return (
              <button
                type="button"
                key={lang.id}
                onClick={() => {
                  playTap(soundEnabled);
                  setLanguage(lang.id);
                }}
                className={`toggle-chip ${active ? 'on' : ''}`}
                style={{ fontSize: 13, padding: '8px 12px' }}
              >
                <span>{lang.flag}</span>
                <span>{lang.native}</span>
              </button>
            );
          })}
        </div>
      </div>

      <button type="submit" className={`btn btn-block ${savedToast ? 'btn-success' : 'btn-primary'}`}>
        {savedToast ? (
          <>
            <Check size={19} /> Profile Saved Locally!
          </>
        ) : (
          <>
            <Sparkles size={18} /> Save Child Profile
          </>
        )}
      </button>
    </form>
  );
}
