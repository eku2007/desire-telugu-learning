import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { AVATARS } from '../data/gamification';
import AvatarBadge from '../components/AvatarBadge';

const GOALS = [
  { minutes: 5, label: 'Casual', desc: '5 min / day' },
  { minutes: 10, label: 'Regular', desc: '10 min / day' },
  { minutes: 20, label: 'Serious', desc: '20 min / day' },
  { minutes: 30, label: 'Hero Mode', desc: '30 min / day' },
];

export default function CreateProfilePage() {
  const { state, completeOnboarding } = useGame();
  const navigate = useNavigate();

  const [name, setName] = useState(state.profile.name === 'Explorer' ? '' : state.profile.name);
  const [avatar, setAvatar] = useState(state.profile.avatar || 'cyber-owl');
  const [goalMinutes, setGoalMinutes] = useState(state.profile.goalMinutes || 10);
  const [dailyFocus, setDailyFocus] = useState(state.profile.dailyFocus || 'Speaking & Conversation');

  const handleSubmit = (e) => {
    e.preventDefault();
    completeOnboarding({
      name: name.trim() || 'Hero',
      avatar,
      goalMinutes,
      dailyFocus,
    });
    navigate('/');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '28px 18px',
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="card card-glow animate-fade-up"
        style={{ width: '100%', maxWidth: 540, padding: 28 }}
      >
        <div className="flex items-center gap-3 mb-4">
          <AvatarBadge avatarId={avatar} size={58} />
          <div>
            <div className="badge mb-1">
              <Sparkles size={12} /> Player Setup
            </div>
            <h1 className="page-title" style={{ fontSize: '1.65rem' }}>
              Create Your Hero
            </h1>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="field">
            <label className="field-label" htmlFor="player-name">
              Your Player Name
            </label>
            <input
              id="player-name"
              className="input"
              placeholder="e.g. Arjun, Priya, Kabir..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={24}
              autoFocus
            />
          </div>

          <div className="field">
            <span className="field-label">Choose Your Avatar</span>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {AVATARS.map((av) => {
                const selected = avatar === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatar(av.id)}
                    className="card"
                    style={{
                      padding: '12px 8px',
                      textAlign: 'center',
                      borderColor: selected ? av.ring : 'var(--border-subtle)',
                      background: selected ? `${av.ring}22` : 'var(--bg-surface-elevated)',
                      boxShadow: selected ? `0 0 20px ${av.ring}44` : 'none',
                    }}
                  >
                    <div style={{ fontSize: '1.9rem' }}>{av.emoji}</div>
                    <div className="text-xs font-bold mt-2">{av.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field">
            <span className="field-label">Daily Learning Goal</span>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {GOALS.map((g) => {
                const selected = goalMinutes === g.minutes;
                return (
                  <button
                    key={g.minutes}
                    type="button"
                    onClick={() => setGoalMinutes(g.minutes)}
                    className="option-btn"
                    style={{
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: 2,
                      padding: '12px 14px',
                      borderColor: selected ? 'var(--purple-400)' : 'var(--border-subtle)',
                      background: selected ? 'rgba(147, 51, 234, 0.25)' : undefined,
                    }}
                  >
                    <span className="font-bold text-sm">{g.label}</span>
                    <span className="text-xs text-muted">{g.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="daily-focus">
              Main Goal
            </label>
            <select
              id="daily-focus"
              className="select"
              value={dailyFocus}
              onChange={(e) => setDailyFocus(e.target.value)}
            >
              <option>Speaking & Conversation</option>
              <option>Travel & Living in Telangana / AP</option>
              <option>Understanding Telugu Movies & Songs</option>
              <option>Talking with Friends & Family</option>
              <option>Reading & Writing Telugu Script</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-block mt-2">
            Enter World 1 <ArrowRight size={19} />
          </button>
        </div>
      </form>
    </div>
  );
}
