import { useNavigate } from 'react-router-dom';
import {
  Play,
  Flame,
  Coins,
  Heart,
  Zap,
  Gift,
  CheckCircle2,
  Map,
  Gamepad2,
  Headphones,
  Mic,
  MessageCircle,
  Swords,
  ArrowRight,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ALL_LESSONS, WORLDS, getNextRecommendedLesson, getWorldProgress } from '../data/curriculum';
import { DAILY_MISSIONS, HEART_REFILL_COST, MAX_HEARTS } from '../data/gamification';
import AvatarBadge from '../components/AvatarBadge';

export default function DashboardPage() {
  const { state, levelInfo, claimMission, refillHearts, todayKey } = useGame();
  const navigate = useNavigate();

  const rec = getNextRecommendedLesson(state.completedLessons, state.xp, state.defeatedBosses);
  const currentWorld = rec.world || WORLDS[0];
  const worldProgress = getWorldProgress(currentWorld, state.completedLessons, state.defeatedBosses);
  const totalLessonsCount = ALL_LESSONS.length;
  const overallPercent = Math.round(
    ((state.completedLessons.length + state.defeatedBosses.length) /
      (totalLessonsCount + WORLDS.length)) *
      100
  );

  const handleContinue = () => {
    if (rec.type === 'boss') {
      navigate(`/play/boss/${currentWorld.id}`);
    } else if (rec.lesson) {
      navigate(`/lesson/${currentWorld.id}/${rec.lesson.id}`);
    } else {
      navigate('/worlds');
    }
  };

  return (
    <div className="flex flex-col gap-5 animate-fade-up">
      {/* Hero Banner */}
      <section
        className="card card-glow"
        style={{
          background:
            'radial-gradient(circle at 90% 10%, rgba(236, 72, 153, 0.25), transparent 50%), radial-gradient(circle at 10% 80%, rgba(147, 51, 234, 0.35), transparent 55%), var(--bg-surface)',
          padding: '24px',
        }}
      >
        <div className="flex wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <AvatarBadge avatarId={state.profile.avatar} size={64} />
            <div>
              <div className="text-xs font-bold" style={{ color: 'var(--purple-300)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                నమస్కారం • Welcome Back
              </div>
              <h1 className="page-title" style={{ fontSize: 'clamp(1.5rem, 3.8vw, 2.1rem)' }}>
                {state.profile.name}
              </h1>
              <div className="text-sm text-muted">
                Level {levelInfo.level} • {levelInfo.currentXP}/{levelInfo.nextLevelXP} XP to Level {levelInfo.level + 1}
              </div>
            </div>
          </div>

          <button className="btn btn-primary btn-lg" onClick={handleContinue}>
            {rec.type === 'boss' ? <Swords size={20} /> : <Play size={20} fill="currentColor" />}
            {rec.type === 'boss' ? 'Fight Boss Battle' : 'Continue Learning'}
          </button>
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-xs text-secondary mb-2">
            <span>Level {levelInfo.level} XP Progress</span>
            <span>{levelInfo.progressPercent}%</span>
          </div>
          <div className="progress-track lg">
            <div className="progress-fill" style={{ width: `${levelInfo.progressPercent}%` }} />
          </div>
        </div>
      </section>

      {/* Core Stats Strip */}
      <section className="grid grid-4">
        <div className="card" style={{ padding: 16 }}>
          <div className="flex items-center gap-2 text-xs text-muted mb-2">
            <Zap size={15} color="var(--purple-400)" /> Total XP
          </div>
          <div className="font-display" style={{ fontSize: '1.55rem', fontWeight: 800 }}>
            {state.xp}
          </div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="flex items-center gap-2 text-xs text-muted mb-2">
            <Flame size={15} color="var(--orange-streak)" /> Daily Streak
          </div>
          <div className="font-display" style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--orange-streak)' }}>
            {state.streak} {state.streak === 1 ? 'Day' : 'Days'}
          </div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="flex items-center gap-2 text-xs text-muted mb-2">
            <Coins size={15} color="var(--gold-xp)" /> Coins
          </div>
          <div className="font-display" style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--gold-xp)' }}>
            {state.coins}
          </div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="flex items-center justify-between text-xs text-muted mb-2">
            <span className="flex items-center gap-2">
              <Heart size={15} color="var(--red-danger)" /> Hearts
            </span>
            {state.hearts < MAX_HEARTS && (
              <button
                className="text-xs font-bold"
                style={{ color: 'var(--gold-xp)' }}
                onClick={refillHearts}
              >
                Refill ({HEART_REFILL_COST})
              </button>
            )}
          </div>
          <div className="font-display" style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--red-danger)' }}>
            {state.hearts}/{MAX_HEARTS}
          </div>
        </div>
      </section>

      {/* Current World + Recommended Lesson */}
      <section className="grid grid-2">
        <div className="card card-interactive" style={{ cursor: 'pointer' }} onClick={() => navigate(`/worlds/${currentWorld.id}`)}>
          <div className="flex justify-between items-center mb-2">
            <span className="badge" style={{ borderColor: currentWorld.color, color: currentWorld.color }}>
              World {currentWorld.number} of 7
            </span>
            <span className="text-xs text-muted">Overall: {overallPercent}%</span>
          </div>
          <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
            {currentWorld.title}
          </h2>
          <p className="telugu text-sm" style={{ color: currentWorld.color, marginBottom: 8 }}>
            {currentWorld.teluguTitle}
          </p>
          <p className="text-sm text-muted mb-4">{currentWorld.subtitle}</p>
          <div className="flex justify-between text-xs text-secondary mb-2">
            <span>
              {worldProgress.done}/{worldProgress.total} Lessons • Boss {worldProgress.bossDone ? 'Cleared' : 'Pending'}
            </span>
            <span>{worldProgress.percent}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${worldProgress.percent}%`, background: currentWorld.accent }} />
          </div>
        </div>

        <div className={`card ${rec.type === 'boss' ? 'card-boss' : ''}`}>
          <div className="flex justify-between items-center mb-2">
            <span className={`badge ${rec.type === 'boss' ? 'badge-red' : 'badge-cyan'}`}>
              {rec.type === 'boss' ? 'Boss Unlocked' : 'Recommended Next'}
            </span>
            {rec.lesson && <span className="text-xs text-muted">+{rec.lesson.xpReward} XP</span>}
          </div>
          {rec.type === 'boss' ? (
            <>
              <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
                {currentWorld.bossTitle}
              </h2>
              <p className="text-sm text-muted mb-4">{currentWorld.bossSubtitle}</p>
              <button className="btn btn-danger btn-block" onClick={() => navigate(`/play/boss/${currentWorld.id}`)}>
                <Swords size={18} /> Challenge Boss
              </button>
            </>
          ) : (
            <>
              <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
                {rec.lesson.title}
              </h2>
              <p className="text-sm text-muted mb-2">{rec.lesson.intro}</p>
              <div className="flex gap-2 mb-4">
                <span className="badge">{rec.lesson.topic}</span>
                <span className="badge badge-gold">{rec.lesson.duration}</span>
              </div>
              <button
                className="btn btn-primary btn-block"
                onClick={() => navigate(`/lesson/${currentWorld.id}/${rec.lesson.id}`)}
              >
                Start Lesson <ArrowRight size={17} />
              </button>
            </>
          )}
        </div>
      </section>

      {/* Daily Missions */}
      <section className="card">
        <div className="section-header">
          <h2 className="section-title flex items-center gap-2">
            <Gift size={20} color="var(--gold-xp)" /> Daily Missions
          </h2>
          <span className="text-xs text-muted">Resets daily</span>
        </div>
        <div className="grid grid-3">
          {DAILY_MISSIONS.map((m) => {
            const current = Math.min(m.target, state.dailyStats[m.metric] || 0);
            const done = current >= m.target;
            const claimed = state.claimedMissions.includes(`${todayKey}:${m.id}`);
            const pct = Math.round((current / m.target) * 100);
            return (
              <div
                key={m.id}
                className="card"
                style={{
                  padding: 16,
                  background: 'rgba(11, 7, 22, 0.72)',
                  borderColor: claimed
                    ? 'rgba(16, 185, 129, 0.45)'
                    : done
                    ? 'rgba(251, 191, 36, 0.6)'
                    : 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span style={{ fontSize: '1.4rem' }}>{m.icon}</span>
                  <span className="badge badge-gold">+{m.coinReward} Coins</span>
                </div>
                <div className="font-bold text-sm mb-2">{m.title}</div>
                <div className="progress-track sm mb-2">
                  <div
                    className={`progress-fill ${done ? 'green' : ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted">
                    {current}/{m.target}
                  </span>
                  {claimed ? (
                    <span className="text-xs font-bold flex items-center gap-1" style={{ color: 'var(--green-win)' }}>
                      <CheckCircle2 size={14} /> Claimed
                    </span>
                  ) : done ? (
                    <button className="btn btn-gold btn-sm" onClick={() => claimMission(m.id)}>
                      Claim
                    </button>
                  ) : (
                    <span className="text-xs text-muted">+{m.xpReward} XP</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Launch Modes */}
      <section>
        <div className="section-header">
          <h2 className="section-title">Quick Training Modes</h2>
        </div>
        <div className="grid grid-3">
          {[
            { label: 'Worlds Map', sub: '7 RPG stages', icon: Map, to: '/worlds', color: '#a855f7' },
            { label: 'Daily Challenge', sub: 'Spaced revision', icon: Zap, to: '/play/daily', color: '#fbbf24' },
            { label: 'Game Arena', sub: 'All 9 modes', icon: Gamepad2, to: '/games', color: '#ec4899' },
            { label: 'Conversations', sub: 'Roleplay quests', icon: MessageCircle, to: '/conversation', color: '#22d3ee' },
            { label: 'Listening Lab', sub: 'Train your ear', icon: Headphones, to: '/listening', color: '#38bdf8' },
            { label: 'Speaking Lab', sub: 'Voice practice', icon: Mic, to: '/speaking', color: '#10b981' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.to}
                className="card card-interactive text-center"
                style={{ padding: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}
                onClick={() => navigate(item.to)}
              >
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 15,
                    display: 'grid',
                    placeItems: 'center',
                    background: `${item.color}22`,
                    border: `1px solid ${item.color}55`,
                  }}
                >
                  <Icon size={22} color={item.color} />
                </div>
                <div className="font-bold text-sm">{item.label}</div>
                <div className="text-xs text-muted">{item.sub}</div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
