import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Play,
  Swords,
  Lock,
  Clock,
  Zap,
  Coins,
  Gamepad2,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getWorldById, getWorldProgress, isWorldUnlocked } from '../data/curriculum';

export default function WorldDetailPage() {
  const { worldId } = useParams();
  const navigate = useNavigate();
  const { state } = useGame();

  const world = getWorldById(worldId);
  if (!world) {
    return (
      <div className="card text-center">
        <h2 className="section-title mb-2">World not found</h2>
        <button className="btn btn-primary" onClick={() => navigate('/worlds')}>
          Back to Worlds Map
        </button>
      </div>
    );
  }

  const unlocked = isWorldUnlocked(world, state.xp, state.defeatedBosses);
  const progress = getWorldProgress(world, state.completedLessons, state.defeatedBosses);
  const allLessonsDone = progress.done >= progress.total;

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <div>
        <button className="btn btn-ghost btn-sm mb-3" onClick={() => navigate('/worlds')}>
          <ArrowLeft size={16} /> Back to Worlds Map
        </button>

        <div
          className="card card-glow"
          style={{
            background: `linear-gradient(135deg, ${world.color}2a 0%, rgba(16,10,31,0.95) 60%)`,
            borderColor: `${world.color}66`,
          }}
        >
          <div className="flex wrap justify-between items-center gap-4">
            <div style={{ flex: 1, minWidth: 240 }}>
              <span className="badge mb-2" style={{ borderColor: world.color, color: world.color }}>
                World {world.number}
              </span>
              <h1 className="page-title">{world.title}</h1>
              <div className="telugu mb-2" style={{ color: world.color, fontSize: '1.15rem', fontWeight: 600 }}>
                {world.teluguTitle}
              </div>
              <p className="text-muted text-sm">{world.description}</p>
            </div>
            <div style={{ minWidth: 180 }}>
              <div className="flex justify-between text-xs text-secondary mb-2">
                <span>World Progress</span>
                <span>{progress.percent}%</span>
              </div>
              <div className="progress-track lg mb-3">
                <div
                  className="progress-fill"
                  style={{ width: `${progress.percent}%`, background: world.accent }}
                />
              </div>
              <div className="flex gap-2">
                <button
                  className="btn btn-secondary btn-sm w-full"
                  onClick={() => navigate(`/play/quiz/${world.id}`)}
                  disabled={!unlocked}
                >
                  <Gamepad2 size={15} /> Practice Quiz
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lessons List */}
      <section className="flex flex-col gap-3">
        <h2 className="section-title">World Missions & Lessons</h2>
        {world.lessons.map((lesson, idx) => {
          const completed = state.completedLessons.includes(lesson.id);
          return (
            <div
              key={lesson.id}
              className="card card-interactive flex wrap items-center justify-between gap-4"
              style={{
                cursor: unlocked ? 'pointer' : 'not-allowed',
                opacity: unlocked ? 1 : 0.6,
                borderColor: completed ? 'rgba(16, 185, 129, 0.45)' : undefined,
              }}
              onClick={() => {
                if (unlocked) navigate(`/lesson/${world.id}/${lesson.id}`);
              }}
            >
              <div className="flex items-center gap-4" style={{ flex: 1, minWidth: 220 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 15,
                    display: 'grid',
                    placeItems: 'center',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: '1.1rem',
                    background: completed
                      ? 'var(--green-soft)'
                      : `${world.color}25`,
                    color: completed ? 'var(--green-win)' : world.color,
                    border: `1px solid ${completed ? 'var(--green-win)' : `${world.color}66`}`,
                    flexShrink: 0,
                  }}
                >
                  {completed ? <CheckCircle2 size={22} /> : idx + 1}
                </div>
                <div>
                  <div className="flex wrap items-center gap-2 mb-1">
                    <span className="font-bold">{lesson.title}</span>
                    <span className="badge">{lesson.topic}</span>
                  </div>
                  <div className="flex wrap gap-3 text-xs text-muted">
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> {lesson.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Zap size={12} color="var(--purple-400)" /> +{lesson.xpReward} XP
                    </span>
                    <span className="flex items-center gap-1">
                      <Coins size={12} color="var(--gold-xp)" /> +{lesson.coinReward} Coins
                    </span>
                  </div>
                </div>
              </div>

              <button
                className={`btn btn-sm ${completed ? 'btn-ghost' : 'btn-primary'}`}
                disabled={!unlocked}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/lesson/${world.id}/${lesson.id}`);
                }}
              >
                <Play size={14} fill="currentColor" /> {completed ? 'Review' : 'Start'}
              </button>
            </div>
          );
        })}
      </section>

      {/* Boss Battle Card */}
      <section className="card card-boss">
        <div className="flex wrap items-center justify-between gap-4">
          <div style={{ flex: 1, minWidth: 230 }}>
            <div className="flex items-center gap-2 mb-2">
              <span className={`badge ${progress.bossDone ? 'badge-green' : 'badge-red'}`}>
                {progress.bossDone ? 'Boss Defeated' : 'World Boss Battle'}
              </span>
              <span className="badge badge-gold">+{world.bossRewardXP} XP</span>
              <span className="badge badge-gold">+{world.bossRewardCoins} Coins</span>
            </div>
            <h2 className="section-title" style={{ fontSize: '1.4rem' }}>
              <Swords size={20} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8 }} />
              {world.bossTitle}
            </h2>
            <p className="text-sm text-secondary mt-2">{world.bossSubtitle}</p>
            {!allLessonsDone && !progress.bossDone && (
              <p className="text-xs text-muted mt-2">
                Tip: Complete all {progress.total} lessons first, or test your skills now if unlocked!
              </p>
            )}
          </div>
          <button
            className="btn btn-danger btn-lg"
            disabled={!unlocked}
            onClick={() => navigate(`/play/boss/${world.id}`)}
          >
            {!unlocked ? (
              <>
                <Lock size={18} /> Locked
              </>
            ) : (
              <>
                <Swords size={18} /> {progress.bossDone ? 'Rematch Boss' : 'Fight Boss'}
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
