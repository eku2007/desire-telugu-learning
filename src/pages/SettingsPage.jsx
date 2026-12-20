import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cloud, Volume2, RotateCcw, LogIn, Sliders } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getCloudStatusMessage } from '../services/firebase';

export default function SettingsPage() {
  const { state, updateSettings, resetProgress } = useGame();
  const navigate = useNavigate();
  const [cloud, setCloud] = useState({ mode: 'Checking...', detail: '', connected: false });
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    getCloudStatusMessage().then(setCloud);
  }, []);

  const Toggle = ({ label, desc, checked, onChange }) => (
    <div className="flex items-center justify-between gap-4" style={{ padding: '12px 0', borderBottom: '1px solid var(--border-subtle)' }}>
      <div>
        <div className="font-bold text-sm">{label}</div>
        <div className="text-xs text-muted">{desc}</div>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        aria-pressed={checked}
        style={{
          width: 52,
          height: 28,
          borderRadius: 999,
          padding: 3,
          background: checked ? 'var(--purple-600)' : 'rgba(255,255,255,0.12)',
          border: `1px solid ${checked ? 'var(--purple-400)' : 'var(--border-subtle)'}`,
          transition: 'all 0.2s',
          display: 'flex',
          justifyContent: checked ? 'flex-end' : 'flex-start',
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: '#fff',
            display: 'block',
          }}
        />
      </button>
    </div>
  );

  return (
    <div className="animate-fade-up flex flex-col gap-5" style={{ maxWidth: 720, margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div className="badge" style={{ width: 'fit-content' }}>
          <Sliders size={12} /> Preferences
        </div>
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Customize pronunciation helpers, sound effects, and cloud sync.</p>
      </div>

      <section className="card">
        <h2 className="section-title mb-2">Learning Display</h2>
        <Toggle
          label="Show Roman Telugu"
          desc="Display phonetic English spelling beneath Telugu script (great for beginners)."
          checked={state.settings.showRoman}
          onChange={(v) => updateSettings({ showRoman: v })}
        />
        <Toggle
          label="Show Hinglish Explanations"
          desc="Show friendly Hindi-English hints to grasp meanings faster."
          checked={state.settings.showHinglish}
          onChange={(v) => updateSettings({ showHinglish: v })}
        />
        <Toggle
          label="Game Sound Effects"
          desc="Play satisfying chimes for right answers, coins, and level ups."
          checked={state.settings.sfxEnabled}
          onChange={(v) => updateSettings({ sfxEnabled: v })}
        />
      </section>

      <section className="card">
        <h2 className="section-title flex items-center gap-2 mb-3">
          <Volume2 size={18} color="var(--cyan-neon)" /> Audio Speed
        </h2>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min="0.55"
            max="1.15"
            step="0.05"
            value={state.settings.speechRate}
            onChange={(e) => updateSettings({ speechRate: parseFloat(e.target.value) })}
            style={{ flex: 1, accentColor: 'var(--purple-500)' }}
          />
          <span className="badge badge-cyan">{state.settings.speechRate.toFixed(2)}x</span>
        </div>
      </section>

      <section className="card">
        <h2 className="section-title flex items-center gap-2 mb-2">
          <Cloud size={18} color={cloud.connected ? 'var(--green-win)' : 'var(--purple-300)'} /> Account & Cloud Sync
        </h2>
        <p className="text-sm font-bold" style={{ color: cloud.connected ? 'var(--green-win)' : 'var(--purple-300)' }}>
          {cloud.mode}
        </p>
        <p className="text-xs text-muted mt-1 mb-3">{cloud.detail}</p>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/auth')}>
          <LogIn size={15} /> Switch Account / Login
        </button>
      </section>

      <section className="card" style={{ borderColor: 'rgba(244, 63, 94, 0.35)' }}>
        <h2 className="section-title mb-2" style={{ color: '#fda4af' }}>
          Danger Zone
        </h2>
        <p className="text-xs text-muted mb-3">
          Reset all local XP, streaks, unlocked worlds, and completed lessons back to zero.
        </p>
        {!confirmReset ? (
          <button className="btn btn-danger btn-sm" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={15} /> Reset All Progress
          </button>
        ) : (
          <div className="flex wrap gap-2">
            <button
              className="btn btn-danger btn-sm"
              onClick={() => {
                resetProgress();
                setConfirmReset(false);
                navigate('/welcome');
              }}
            >
              Confirm Reset
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
