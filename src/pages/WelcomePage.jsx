import { useNavigate } from 'react-router-dom';
import { Sparkles, Gamepad2, Globe2, Trophy, ArrowRight } from 'lucide-react';
import { useGame } from '../context/GameContext';

export default function WelcomePage() {
  const navigate = useNavigate();
  const { continueAsGuest } = useGame();

  const handleGuestStart = () => {
    continueAsGuest();
    navigate('/create-profile');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 20px',
      }}
    >
      <div style={{ maxWidth: 880, width: '100%', textAlign: 'center' }} className="animate-fade-up">
        <div
          className="brand-mark animate-float"
          style={{
            width: 84,
            height: 84,
            fontSize: '2.6rem',
            margin: '0 auto 20px',
            borderRadius: 26,
            boxShadow: '0 0 42px rgba(168, 85, 247, 0.55)',
          }}
        >
          తె
        </div>

        <div className="badge mb-3">
          <Sparkles size={13} /> Zero to Confident Spoken Telugu
        </div>

        <h1
          style={{
            fontSize: 'clamp(2.8rem, 7vw, 4.8rem)',
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: '0.06em',
            background: 'linear-gradient(135deg, #ffffff 0%, #e9d5ff 40%, #c084fc 75%, #ec4899 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            marginBottom: 14,
          }}
        >
          DESIRE
        </h1>

        <p
          className="telugu"
          style={{ fontSize: '1.3rem', color: 'var(--purple-300)', marginBottom: 12 }}
        >
          నమస్కారం! తెలుగు ఆటలా నేర్చుకోండి!
        </p>

        <p
          className="text-muted"
          style={{ maxWidth: 560, margin: '0 auto 30px', fontSize: '1.05rem' }}
        >
          Master real spoken Telugu across <strong style={{ color: 'var(--text-primary)' }}>7 progressive RPG worlds</strong>, interactive games, boss battles, listening labs, and Hinglish explanations — starting from absolute zero.
        </p>

        <div className="flex wrap justify-center gap-3 mb-4">
          <button className="btn btn-primary btn-lg" onClick={handleGuestStart}>
            Start Your Quest <ArrowRight size={20} />
          </button>
          <button className="btn btn-secondary btn-lg" onClick={() => navigate('/auth')}>
            Login / Sign Up
          </button>
        </div>

        <p className="text-xs text-muted" style={{ marginBottom: 38 }}>
          Works 100% offline in Guest Mode — no account or API key required.
        </p>

        <div className="grid grid-3" style={{ textAlign: 'left' }}>
          <div className="card">
            <Globe2 size={24} color="var(--cyan-neon)" style={{ marginBottom: 10 }} />
            <h3 className="section-title" style={{ fontSize: '1.05rem', marginBottom: 4 }}>
              7 Unlockable Worlds
            </h3>
            <p className="text-sm text-muted">
              From Telugu Newbie vowels to Telugu Hero storytelling, unlocked with XP & Boss victories.
            </p>
          </div>
          <div className="card">
            <Gamepad2 size={24} color="var(--purple-400)" style={{ marginBottom: 10 }} />
            <h3 className="section-title" style={{ fontSize: '1.05rem', marginBottom: 4 }}>
              9 Playable Game Modes
            </h3>
            <p className="text-sm text-muted">
              Word Match, Quiz Battle, Sentence Builder, Fill Blank, Listening, Speaking & RPG Quests.
            </p>
          </div>
          <div className="card">
            <Trophy size={24} color="var(--gold-xp)" style={{ marginBottom: 10 }} />
            <h3 className="section-title" style={{ fontSize: '1.05rem', marginBottom: 4 }}>
              Spoken Telugu + Hinglish
            </h3>
            <p className="text-sm text-muted">
              Every card gives Telugu script, Roman pronunciation, English meaning, and easy Hinglish.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
