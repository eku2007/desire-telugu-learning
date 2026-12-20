import { Trophy, Lock, Coins, CheckCircle2 } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/gamification';
import { useGame } from '../context/GameContext';

const RARITY_STYLE = {
  Common: 'var(--text-secondary)',
  Rare: 'var(--cyan-neon)',
  Epic: 'var(--purple-300)',
  Legendary: 'var(--gold-xp)',
};

export default function AchievementsPage() {
  const { state } = useGame();
  const unlockedCount = state.unlockedAchievements.length;

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div className="badge badge-gold" style={{ width: 'fit-content' }}>
          <Trophy size={12} /> {unlockedCount} / {ACHIEVEMENTS.length} Unlocked
        </div>
        <h1 className="page-title">Achievements & Badges</h1>
        <p className="page-subtitle">
          Hit milestones, keep your streak burning, and conquer Boss Battles to claim bonus coin rewards.
        </p>
      </div>

      <div className="card">
        <div className="flex justify-between text-xs text-secondary mb-2">
          <span>Collection Progress</span>
          <span>{Math.round((unlockedCount / ACHIEVEMENTS.length) * 100)}%</span>
        </div>
        <div className="progress-track lg">
          <div
            className="progress-fill gold"
            style={{ width: `${Math.round((unlockedCount / ACHIEVEMENTS.length) * 100)}%` }}
          />
        </div>
      </div>

      <div className="grid grid-3">
        {ACHIEVEMENTS.map((ach) => {
          const unlocked = state.unlockedAchievements.includes(ach.id);
          const color = RARITY_STYLE[ach.rarity] || 'var(--purple-300)';
          return (
            <div
              key={ach.id}
              className="card"
              style={{
                opacity: unlocked ? 1 : 0.62,
                borderColor: unlocked ? `${color}88` : 'var(--border-subtle)',
                background: unlocked
                  ? `linear-gradient(145deg, ${color}1c 0%, rgba(16,10,31,0.95) 65%)`
                  : undefined,
              }}
            >
              <div className="flex justify-between items-start mb-3">
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 16,
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '1.85rem',
                    background: unlocked ? `${color}22` : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${unlocked ? `${color}66` : 'var(--border-subtle)'}`,
                  }}
                >
                  {unlocked ? ach.icon : <Lock size={22} color="var(--text-muted)" />}
                </div>
                <span className="badge" style={{ color, borderColor: `${color}55` }}>
                  {ach.rarity}
                </span>
              </div>
              <h2 className="section-title" style={{ fontSize: '1.1rem', marginBottom: 4 }}>
                {ach.title}
              </h2>
              <p className="text-sm text-muted mb-3">{ach.description}</p>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1 font-bold" style={{ color: 'var(--gold-xp)' }}>
                  <Coins size={13} /> +{ach.coinReward} Coins
                </span>
                {unlocked && (
                  <span className="flex items-center gap-1 font-bold" style={{ color: 'var(--green-win)' }}>
                    <CheckCircle2 size={14} /> Unlocked
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
