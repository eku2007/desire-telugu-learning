import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, LogIn, UserPlus } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { isFirebaseConfigured } from '../services/firebase';

export default function AuthPage() {
  const navigate = useNavigate();
  const { localLogin, localSignup, continueAsGuest } = useGame();

  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Please enter your name.');
        return;
      }
      if (password.length < 4) {
        setError('Password must be at least 4 characters.');
        return;
      }
      const res = localSignup(name, email, password);
      if (!res.ok) setError(res.error);
      else navigate('/');
    } else {
      const res = localLogin(email, password);
      if (!res.ok) setError(res.error);
      else navigate('/');
    }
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
      <div className="card card-glow animate-fade-up" style={{ width: '100%', maxWidth: 440, padding: 28 }}>
        <button className="btn btn-ghost btn-sm mb-3" onClick={() => navigate('/welcome')}>
          <ArrowLeft size={15} /> Back
        </button>

        <h1 className="page-title" style={{ fontSize: '1.75rem', marginBottom: 4 }}>
          {mode === 'login' ? 'Welcome Back' : 'Create Account'}
        </h1>
        <p className="text-sm text-muted mb-4">
          {isFirebaseConfigured()
            ? 'Firebase keys detected — cloud sync is ready to connect.'
            : 'Running in Local Mode: accounts are stored securely on this device.'}
        </p>

        <div className="flex gap-2 mb-4">
          <button
            type="button"
            className={`btn btn-sm w-full ${mode === 'login' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            <LogIn size={15} /> Login
          </button>
          <button
            type="button"
            className={`btn btn-sm w-full ${mode === 'signup' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => {
              setMode('signup');
              setError('');
            }}
          >
            <UserPlus size={15} /> Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {mode === 'signup' && (
            <div className="field">
              <label className="field-label" htmlFor="auth-name">
                Display Name
              </label>
              <input
                id="auth-name"
                className="input"
                placeholder="Your hero name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className="field">
            <label className="field-label" htmlFor="auth-email">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="auth-pass">
              Password
            </label>
            <input
              id="auth-pass"
              type="password"
              className="input"
              placeholder="At least 4 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div
              className="text-sm"
              style={{
                padding: '10px 12px',
                borderRadius: 12,
                background: 'var(--red-soft)',
                border: '1px solid rgba(244,63,94,0.4)',
                color: '#fda4af',
              }}
            >
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block mt-2">
            {mode === 'login' ? 'Sign In & Play' : 'Create Hero Account'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            className="btn btn-ghost btn-sm btn-block"
            onClick={() => {
              continueAsGuest();
              navigate('/create-profile');
            }}
          >
            Continue as Guest Instead
          </button>
        </div>

        <div
          className="flex items-center gap-2 mt-4 text-xs text-muted"
          style={{ justifyContent: 'center' }}
        >
          <ShieldCheck size={14} color="var(--green-win)" />
          <span>No hardcoded secrets. Offline-first storage enabled.</span>
        </div>
      </div>
    </div>
  );
}
