import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Zap, Coins, Trophy, BookOpen, Shield, Edit3, Check, Settings, MessageCircle, Headphones, Mic, ChevronRight } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { AVATARS } from '../data/gamification';
import { WORLDS } from '../data/curriculum';
import AvatarBadge from '../components/AvatarBadge';

export default function ProfilePage() {
  const { state, levelInfo, updateProfile, pushToast } = useGame();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(state.profile.name);
  const [avatar, setAvatar] = useState(state.profile.avatar);

  const saveChanges = () => {
    updateProfile({ name: name.trim() || 'Hero', avatar });
    setEditing(false);
    pushToast({ kind: 'success', icon: '✅', title: 'Profile Updated!' });
  };

  return (
    <div className="animate-fade-up flex flex-col gap-5" style={{ maxWidth: 820, margin: '0 auto' }}>
      <div className="card card-glow flex wrap items-center justify-between gap-4" style={{ padding: 26 }}>
        <div className="flex items-center gap-4">
          <AvatarBadge avatarId={editing ? avatar : state.profile.avatar} size={78} />
          <div>
            {editing ? (
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={24}
                style={{ fontWeight: 700, marginBottom: 6 }}
              />
            ) : (
              <h1 className="page-title">{state.profile.name}</h1>
            )}
            <div className="text-sm text-secondary">
              Level {levelInfo.level} Hero • {state.authMode === 'guest' ? 'Guest Mode' : state.profile.email}
            </div>
            <div className="text-xs text-muted mt-1">
              Goal: {state.profile.goalMinutes} min/day • Focus: {state.profile.dailyFocus}
            </div>
          </div>
        </div>

        {editing ? (
          <button className="btn btn-success btn-sm" onClick={saveChanges}>
            <Check size={16} /> Save Profile
          </button>
        ) : (
          <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
            <Edit3 size={15} /> Edit Profile
          </button>
        )}
      </div>

      {editing && (
        <div className="card">
          <div className="field-label mb-3">Choose Avatar</div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(105px, 1fr))', gap: 10 }}>
            {AVATARS.map((av) => (
              <button
                key={av.id}
                type="button"
                className="card text-center"
                style={{
                  padding: 12,
                  borderColor: avatar === av.id ? av.ring : 'var(--border-subtle)',
                  background: avatar === av.id ? `${av.ring}22` : undefined,
                }}
                onClick={() => setAvatar(av.id)}
              >
                <div style={{ fontSize: '1.8rem' }}>{av.emoji}</div>
                <div className="text-xs font-bold mt-1">{av.label}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-3">
        {[
          { label: 'Total XP', value: state.xp, icon: Zap, color: 'var(--purple-300)' },
          { label: 'Current Streak', value: `${state.streak} days`, icon: Flame, color: 'var(--orange-streak)' },
          { label: 'Longest Streak', value: `${state.longestStreak || state.streak} days`, icon: Shield, color: 'var(--cyan-neon)' },
          { label: 'Coins Earned', value: state.coins, icon: Coins, color: 'var(--gold-xp)' },
          { label: 'Words Learned', value: state.masteredVocab.length, icon: BookOpen, color: 'var(--green-win)' },
          { label: 'Badges Unlocked', value: state.unlockedAchievements.length, icon: Trophy, color: 'var(--pink-neon)' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card" style={{ padding: 18 }}>
              <div className="flex items-center gap-2 text-xs text-muted mb-2">
                <Icon size={15} color={stat.color} /> {stat.label}
              </div>
              <div className="font-display font-bold" style={{ fontSize: '1.5rem', color: stat.color }}>
                {stat.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <h2 className="section-title mb-3">Quick Links</h2>
        <div className="flex flex-col gap-2">
          {[
            { label: 'Achievements & Badges', icon: Trophy, to: '/achievements', color: 'var(--gold-xp)' },
            { label: 'Conversation Quests', icon: MessageCircle, to: '/conversation', color: 'var(--cyan-neon)' },
            { label: 'Listening Lab', icon: Headphones, to: '/listening', color: '#38bdf8' },
            { label: 'Speaking Lab', icon: Mic, to: '/speaking', color: 'var(--green-win)' },
            { label: 'Settings & Cloud Sync', icon: Settings, to: '/settings', color: 'var(--purple-300)' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.to}
                type="button"
                className="option-btn"
                style={{ justifyContent: 'space-between', padding: '12px 14px' }}
                onClick={() => navigate(item.to)}
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} color={item.color} />
                  <span>{item.label}</span>
                </span>
                <ChevronRight size={16} color="var(--text-muted)" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h2 className="section-title mb-3">Worlds Conquered</h2>
        <div className="flex flex-col gap-3">
          {WORLDS.map((w) => {
            const defeated = state.defeatedBosses.includes(w.id);
            const done = w.lessons.filter((l) => state.completedLessons.includes(l.id)).length;
            const pct = Math.round(((done + (defeated ? 1 : 0)) / (w.lessons.length + 1)) * 100);
            return (
              <div key={w.id} className="flex items-center gap-3">
                <span className="badge" style={{ width: 66, justifyContent: 'center' }}>W{w.number}</span>
                <div style={{ flex: 1 }}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-bold">{w.title}</span>
                    <span className="text-muted">
                      {defeated ? 'Boss Defeated' : `${done}/${w.lessons.length} lessons`}
                    </span>
                  </div>
                  <div className="progress-track sm">
                    <div className={`progress-fill ${defeated ? 'green' : ''}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
