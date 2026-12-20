import { useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Zap,
  Blocks,
  TextCursorInput,
  Headphones,
  Mic,
  MessageCircle,
  Swords,
  CalendarCheck,
  Play,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { WORLDS, isWorldUnlocked } from '../data/curriculum';

const GAME_MODES = [
  {
    id: 'match',
    title: 'Word Match',
    badge: 'Reflex',
    desc: 'Pair Telugu words with their correct English meanings before missing hearts.',
    xp: '45 XP',
    icon: LayoutGrid,
    color: '#22d3ee',
    to: '/play/match',
  },
  {
    id: 'quiz',
    title: 'Quiz Battle',
    badge: 'Arcade',
    desc: 'Fast-paced 4-option multiple-choice showdown with streak combos.',
    xp: '55 XP',
    icon: Zap,
    color: '#a855f7',
    to: '/play/quiz',
  },
  {
    id: 'sentence',
    title: 'Sentence Builder',
    badge: 'Grammar',
    desc: 'Arrange shuffled Telugu word tiles into natural spoken SOV order.',
    xp: '60 XP',
    icon: Blocks,
    color: '#ec4899',
    to: '/play/sentence',
  },
  {
    id: 'fill',
    title: 'Fill the Blank',
    badge: 'Logic',
    desc: 'Pick the missing spoken Telugu word to complete real sentences.',
    xp: '50 XP',
    icon: TextCursorInput,
    color: '#fb923c',
    to: '/play/fill',
  },
  {
    id: 'listening',
    title: 'Listening Challenge',
    badge: 'Audio',
    desc: 'Hear spoken Telugu phrases and pick the right English meaning.',
    xp: '55 XP',
    icon: Headphones,
    color: '#38bdf8',
    to: '/listening',
  },
  {
    id: 'speaking',
    title: 'Speaking Challenge',
    badge: 'Voice',
    desc: 'Practice speaking Telugu aloud with speech recognition & self-check.',
    xp: '15 XP / card',
    icon: Mic,
    color: '#10b981',
    to: '/speaking',
  },
  {
    id: 'conversation',
    title: 'Conversation Quest',
    badge: 'RPG',
    desc: 'Interactive branching dialogues at chai stalls, markets & neighborhoods.',
    xp: '85 XP',
    icon: MessageCircle,
    color: '#c084fc',
    to: '/conversation',
  },
  {
    id: 'daily',
    title: 'Daily Challenge',
    badge: 'Revision',
    desc: 'Spaced-revision mix prioritizing older or missed Telugu vocabulary.',
    xp: '75 XP',
    icon: CalendarCheck,
    color: '#fbbf24',
    to: '/play/daily',
  },
];

export default function GamesHubPage() {
  const navigate = useNavigate();
  const { state } = useGame();

  // Highest unlocked world for quick Boss Battle launch
  const unlockedWorlds = WORLDS.filter((w) => isWorldUnlocked(w, state.xp, state.defeatedBosses));
  const bossWorld =
    unlockedWorlds.find((w) => !state.defeatedBosses.includes(w.id)) ||
    unlockedWorlds[unlockedWorlds.length - 1] ||
    WORLDS[0];

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div className="badge" style={{ width: 'fit-content' }}>
          9 Playable Modes
        </div>
        <h1 className="page-title">Game Arena</h1>
        <p className="page-subtitle">
          Every game tracks accuracy, awards real XP & coins, and feeds your spaced-revision memory queue.
        </p>
      </div>

      {/* Featured Boss Battle Banner */}
      <div className="card card-boss flex wrap items-center justify-between gap-4">
        <div>
          <span className="badge badge-red mb-2">Boss Battle • World {bossWorld.number}</span>
          <h2 className="section-title" style={{ fontSize: '1.4rem' }}>
            <Swords size={20} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8 }} />
            {bossWorld.bossTitle}
          </h2>
          <p className="text-sm text-secondary mt-1">{bossWorld.bossSubtitle}</p>
        </div>
        <button className="btn btn-danger btn-lg" onClick={() => navigate(`/play/boss/${bossWorld.id}`)}>
          <Play size={17} fill="currentColor" /> Fight Boss
        </button>
      </div>

      {/* 8 Game Mode Cards */}
      <div className="grid grid-3">
        {GAME_MODES.map((g) => {
          const Icon = g.icon;
          return (
            <div
              key={g.id}
              className="card card-interactive flex flex-col justify-between gap-4"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(g.to)}
            >
              <div>
                <div className="flex justify-between items-center mb-3">
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 15,
                      display: 'grid',
                      placeItems: 'center',
                      background: `${g.color}22`,
                      border: `1px solid ${g.color}55`,
                    }}
                  >
                    <Icon size={24} color={g.color} />
                  </div>
                  <span className="badge" style={{ borderColor: `${g.color}66`, color: g.color }}>
                    {g.badge}
                  </span>
                </div>
                <h3 className="section-title" style={{ fontSize: '1.15rem', marginBottom: 4 }}>
                  {g.title}
                </h3>
                <p className="text-sm text-muted">{g.desc}</p>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-bold" style={{ color: 'var(--gold-xp)' }}>
                  +{g.xp}
                </span>
                <span className="btn btn-primary btn-sm">
                  Play <Play size={13} fill="currentColor" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
