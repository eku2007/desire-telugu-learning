import { useNavigate } from 'react-router-dom';
import {
  Lock,
  CheckCircle2,
  Sparkles,
  Compass,
  Blocks,
  MessageCircle,
  Flame,
  Zap,
  Crown,
  Swords,
  ChevronRight,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { WORLDS, getWorldProgress, isWorldUnlocked } from '../data/curriculum';

const WORLD_ICONS = {
  Sparkles,
  Compass,
  Blocks,
  MessageCircle,
  Flame,
  Zap,
  Crown,
};

export default function WorldsMapPage() {
  const { state, pushToast } = useGame();
  const navigate = useNavigate();

  return (
    <div className="animate-fade-up">
      <div className="page-header">
        <div className="badge" style={{ width: 'fit-content' }}>
          7 Progressive Worlds
        </div>
        <h1 className="page-title">Learning Worlds Map</h1>
        <p className="page-subtitle">
          Earn XP and defeat each World Boss to unlock the next realm on your path to Telugu mastery.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {WORLDS.map((world) => {
          const unlocked = isWorldUnlocked(world, state.xp, state.defeatedBosses);
          const progress = getWorldProgress(world, state.completedLessons, state.defeatedBosses);
          const Icon = WORLD_ICONS[world.icon] || Sparkles;
          const prevWorld = WORLDS.find((w) => w.number === world.number - 1);
          const needBoss = prevWorld && !state.defeatedBosses.includes(prevWorld.id);
          const needXP = Math.max(0, world.requiredXP - state.xp);

          return (
            <div
              key={world.id}
              className={`card ${unlocked ? 'card-interactive' : ''}`}
              style={{
                cursor: 'pointer',
                opacity: unlocked ? 1 : 0.72,
                borderColor: progress.bossDone
                  ? 'rgba(16, 185, 129, 0.5)'
                  : unlocked
                  ? `${world.color}55`
                  : 'var(--border-subtle)',
                background: unlocked
                  ? `linear-gradient(125deg, ${world.color}1e 0%, rgba(16, 10, 31, 0.94) 55%)`
                  : 'rgba(12, 8, 22, 0.85)',
              }}
              onClick={() => {
                if (!unlocked) {
                  pushToast({
                    kind: 'danger',
                    icon: '🔒',
                    title: `${world.title} Locked`,
                    message: needBoss
                      ? `Defeat ${prevWorld.bossTitle} first${needXP > 0 ? ` & earn ${needXP} more XP` : ''}.`
                      : `Earn ${needXP} more XP to unlock.`,
                  });
                  return;
                }
                navigate(`/worlds/${world.id}`);
              }}
            >
              <div className="flex wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4" style={{ flex: 1, minWidth: 240 }}>
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 18,
                      display: 'grid',
                      placeItems: 'center',
                      background: unlocked ? world.accent : 'rgba(255,255,255,0.06)',
                      boxShadow: unlocked ? `0 0 24px ${world.color}44` : 'none',
                      flexShrink: 0,
                    }}
                  >
                    {unlocked ? <Icon size={28} color="#fff" /> : <Lock size={26} color="var(--text-muted)" />}
                  </div>

                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="flex wrap items-center gap-2 mb-1">
                      <span className="badge" style={{ borderColor: world.color, color: world.color }}>
                        World {world.number}
                      </span>
                      {progress.bossDone && (
                        <span className="badge badge-green">
                          <CheckCircle2 size={12} /> Cleared
                        </span>
                      )}
                      {!unlocked && (
                        <span className="badge badge-red">
                          <Lock size={11} /> Locked
                        </span>
                      )}
                    </div>
                    <h2 className="section-title" style={{ fontSize: '1.28rem' }}>
                      {world.title}{' '}
                      <span className="telugu text-sm" style={{ color: world.color, fontWeight: 600 }}>
                        • {world.teluguTitle}
                      </span>
                    </h2>
                    <p className="text-sm text-muted">{world.subtitle}</p>
                  </div>
                </div>

                <div style={{ minWidth: 190 }}>
                  {unlocked ? (
                    <>
                      <div className="flex justify-between text-xs text-secondary mb-2">
                        <span>
                          {progress.done}/{progress.total} Lessons
                        </span>
                        <span>{progress.percent}%</span>
                      </div>
                      <div className="progress-track mb-2">
                        <div
                          className={`progress-fill ${progress.bossDone ? 'green' : ''}`}
                          style={{
                            width: `${progress.percent}%`,
                            background: progress.bossDone ? undefined : world.accent,
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1 text-muted">
                          <Swords size={12} color={progress.bossDone ? 'var(--green-win)' : 'var(--red-danger)'} />
                          {progress.bossDone ? 'Boss Defeated' : world.bossTitle}
                        </span>
                        <span className="flex items-center font-bold" style={{ color: world.color }}>
                          Enter <ChevronRight size={14} />
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-muted" style={{ textAlign: 'right' }}>
                      {needBoss && <div>Defeat World {prevWorld.number} Boss</div>}
                      {needXP > 0 && <div>Need {needXP} more XP ({world.requiredXP} total)</div>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
