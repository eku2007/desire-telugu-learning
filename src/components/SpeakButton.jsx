import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speakTelugu } from '../services/audio';
import { useGame } from '../context/GameContext';

export default function SpeakButton({
  text,
  roman = '',
  label = 'Listen',
  compact = false,
  rateOverride,
  className = '',
}) {
  const { state } = useGame();
  const [speaking, setSpeaking] = useState(false);

  const handleSpeak = async (e) => {
    e?.stopPropagation();
    setSpeaking(true);
    await speakTelugu(text, rateOverride || state.settings.speechRate || 0.85, roman);
    setSpeaking(false);
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleSpeak}
        className={`btn btn-ghost btn-sm ${className}`}
        style={{
          padding: '7px 10px',
          borderColor: speaking ? 'var(--cyan-neon)' : undefined,
          color: speaking ? 'var(--cyan-neon)' : undefined,
        }}
        title="Play Telugu pronunciation"
        aria-label={`Listen to ${roman || text}`}
      >
        <Volume2 size={16} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSpeak}
      className={`btn btn-secondary btn-sm ${className}`}
      style={{
        borderColor: speaking ? 'var(--cyan-neon)' : undefined,
        color: speaking ? 'var(--cyan-neon)' : undefined,
      }}
    >
      <Volume2 size={16} />
      <span>{speaking ? 'Playing...' : label}</span>
    </button>
  );
}
