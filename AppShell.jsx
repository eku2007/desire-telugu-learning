import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Map,
  Gamepad2,
  BookOpen,
  Trophy,
  User,
  Settings,
  MessageCircle,
  Headphones,
  Mic,
  Flame,
  Coins,
  Heart,
  Zap,
  Sparkles,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { HEART_REFILL_COST, MAX_HEARTS } from '../data/gamification';
import AvatarBadge from './AvatarBadge';

const SIDEBAR_LINKS = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/worlds', label: 'Worlds Map', icon: Map },
  { to: '/games', label: 'Game Arena', icon: Gamepad2 },
  { to: '/conversation', label: 'Conversations', icon: MessageCircle },
  { to: '/listening', label: 'Listening Lab', icon: Headphones },
  { to: '/speaking', label: 'Speaking Lab', icon: Mic },
  { to: '/vocabulary', label: 'Vocab Vault', icon: BookOpen },
  { to: '/achievements', label: 'Achievements', icon: Trophy },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const MOBILE_LINKS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/worlds', label: 'Worlds', icon: Map },
  { to: '/games', label: 'Games', icon: Gamepad2 },
  { to: '/vocabulary', label: 'Vocab', icon: BookOpen },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function AppShell({ children }) {
  const { state, levelInfo, toasts, levelUpModal, setLevelUpModal, refillHearts } = useGame();
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <NavLink to="/" className="sidebar-brand">
          <div className="brand-mark">తె</div>
          <div>
            <div className="brand-title">DESIRE</div>
            <div className="brand-sub">Telugu RPG Quest</div>
          </div>
        </NavLink>

        <nav className="sidebar-nav">
          {SIDEBAR_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <NavLink to="/profile" className="flex items-center gap-3" style={{ padding: '6px 8px' }}>
            <AvatarBadge avatarId={state.profile.avatar} size={38} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="font-bold text-sm" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {state.profile.name}
              </div>
              <div className="text-xs text-muted">
                LVL {levelInfo.level} • {state.xp} XP
              </div>
            </div>
          </NavLink>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-area">
        <header className="topbar">
          <NavLink to="/" className="topbar-brand-mobile">
            <div className="brand-mark" style={{ width: 34, height: 34, fontSize: '1.1rem' }}>
              తె
            </div>
            <span className="brand-title" style={{ fontSize: '1.05rem' }}>
              DESIRE
            </span>
          </NavLink>

          <div className="topbar-stats">
            <button
              className="stat-pill streak"
              title="Daily Streak"
              onClick={() => navigate('/profile')}
            >
              <Flame size={15} fill="currentColor" />
              <span>{state.streak}</span>
            </button>
            <button
              className="stat-pill xp"
              title="Total XP & Level"
              onClick={() => navigate('/profile')}
            >
              <Zap size={15} fill="currentColor" />
              <span>LVL {levelInfo.level}</span>
            </button>
            <button
              className="stat-pill coins"
              title="Coins"
              onClick={() => navigate('/achievements')}
            >
              <Coins size={15} />
              <span>{state.coins}</span>
            </button>
            <button
              className="stat-pill hearts"
              title={
                state.hearts < MAX_HEARTS
                  ? `Tap to refill hearts (${HEART_REFILL_COST} coins)`
                  : 'Hearts full'
              }
              onClick={() => {
                if (state.hearts < MAX_HEARTS) refillHearts();
              }}
            >
              <Heart size={15} fill="currentColor" />
              <span>
                {state.hearts}/{MAX_HEARTS}
              </span>
            </button>
          </div>
        </header>

        <main className="page-container">{children}</main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="bottom-nav">
        {MOBILE_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Toasts */}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind || ''}`}>
            <span style={{ fontSize: '1.35rem' }}>{t.icon || '✨'}</span>
            <div>
              <div className="font-bold text-sm">{t.title}</div>
              {t.message && <div className="text-xs text-muted">{t.message}</div>}
            </div>
          </div>
        ))}
      </div>

      {/* Level Up Modal */}
      {levelUpModal && (
        <div className="modal-backdrop" onClick={() => setLevelUpModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: '3.6rem', marginBottom: 8 }} className="animate-float">
              🎉
            </div>
            <div className="badge badge-gold mb-2">
              <Sparkles size={13} /> Level Up!
            </div>
            <h2 className="page-title" style={{ marginBottom: 8 }}>
              Level {levelUpModal.level} Reached!
            </h2>
            <p className="text-secondary mb-4">
              Your Telugu power just leveled up. You earned{' '}
              <strong style={{ color: 'var(--gold-xp)' }}>+{levelUpModal.bonusCoins} bonus coins</strong>!
            </p>
            <button className="btn btn-primary btn-block" onClick={() => setLevelUpModal(null)}>
              Keep Playing
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
