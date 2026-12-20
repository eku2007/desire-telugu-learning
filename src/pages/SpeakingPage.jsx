import { useRef, useState } from 'react';
import { Mic, MicOff, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { ALL_VOCAB } from '../data/curriculum';
import { createTeluguRecognizer, supportsSpeechRecognition, playSfx } from '../services/audio';
import { useGame } from '../context/GameContext';
import SpeakButton from '../components/SpeakButton';

const SPEAKING_PHRASES = ALL_VOCAB.filter((v) => v.example).slice(0, 12);

export default function SpeakingPage() {
  const { state, recordSpeakingPractice, pushToast } = useGame();
  const [idx, setIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState('');
  const [completedIdx, setCompletedIdx] = useState([]);
  const recRef = useRef(null);

  const supported = supportsSpeechRecognition();
  const current = SPEAKING_PHRASES[idx];

  const startMic = () => {
    if (!supported) {
      setStatus('Your browser does not support Speech Recognition. Listen, speak aloud, and tap "I Spoke It!" below.');
      return;
    }
    setTranscript('');
    setStatus('Listening... Speak clearly in Telugu.');
    const rec = createTeluguRecognizer({
      onResult: (alts) => {
        const heard = alts[0] || '';
        setTranscript(heard);
        setStatus('Nice attempt! Compare what was heard with the phrase above.');
        if (!completedIdx.includes(idx)) {
          setCompletedIdx((c) => [...c, idx]);
          recordSpeakingPractice();
          playSfx('correct', state.settings.sfxEnabled);
          pushToast({ kind: 'success', icon: '🎙️', title: 'Great Speaking Practice!', message: '+15 XP • +5 Coins' });
        }
      },
      onError: () => {
        setStatus('Could not capture voice clearly. Try again or use "I Spoke It!" self-check.');
        setListening(false);
      },
      onEnd: () => setListening(false),
    });
    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const stopMic = () => {
    recRef.current?.stop();
    setListening(false);
  };

  const markPracticed = () => {
    if (!completedIdx.includes(idx)) {
      setCompletedIdx((c) => [...c, idx]);
      recordSpeakingPractice();
      pushToast({ kind: 'success', icon: '🎙️', title: 'Speaking Logged!', message: '+15 XP • +5 Coins' });
    }
    setTranscript('');
    setStatus('');
    setIdx((i) => (i + 1) % SPEAKING_PHRASES.length);
  };

  return (
    <div className="animate-fade-up flex flex-col gap-5" style={{ maxWidth: 720, margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div className="badge badge-green" style={{ width: 'fit-content' }}>
          <Mic size={12} /> Speaking & Pronunciation Lab
        </div>
        <h1 className="page-title">Speaking Challenge</h1>
        <p className="page-subtitle">
          Hear native rhythm, say the Telugu phrase out loud, and build fearless speaking confidence.
        </p>
      </div>

      <div className="card card-glow flex flex-col gap-4" style={{ padding: 28 }}>
        <div className="flex justify-between items-center">
          <span className="badge">
            Phrase {idx + 1} / {SPEAKING_PHRASES.length}
          </span>
          <span className="text-xs text-muted">Practiced today: {state.speakingPracticed}</span>
        </div>

        <div
          className="text-center"
          style={{
            padding: '28px 16px',
            borderRadius: 'var(--radius-lg)',
            background: 'rgba(8,5,18,0.78)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="telugu" style={{ fontSize: 'clamp(1.8rem, 5vw, 2.5rem)', fontWeight: 700 }}>
            {current.example.te}
          </div>
          {state.settings.showRoman && (
            <div style={{ color: 'var(--purple-300)', fontSize: '1.15rem', fontWeight: 700, marginTop: 8 }}>
              {current.example.roman}
            </div>
          )}
          <div className="text-secondary mt-3">{current.example.en}</div>
          {state.settings.showHinglish && (
            <div className="text-xs text-muted mt-1">Hinglish: {current.example.hinglish}</div>
          )}

          <div className="flex justify-center gap-2 mt-4">
            <SpeakButton text={current.example.te} roman={current.example.roman} label="Normal" />
            <SpeakButton text={current.example.te} roman={current.example.roman} rateOverride={0.6} label="Slow" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            className={`btn ${listening ? 'btn-danger' : 'btn-primary'}`}
            style={{
              width: 82,
              height: 82,
              borderRadius: '50%',
              animation: listening ? 'pulseGlow 1s infinite' : undefined,
            }}
            onClick={listening ? stopMic : startMic}
            aria-label={listening ? 'Stop microphone' : 'Start speaking'}
          >
            {listening ? <MicOff size={32} /> : <Mic size={32} />}
          </button>
          <div className="text-xs text-muted text-center">
            {listening ? 'Tap to stop recording' : supported ? 'Tap microphone & speak aloud' : 'Voice recognition unavailable in this browser'}
          </div>
          {status && <div className="text-sm text-secondary text-center">{status}</div>}
          {transcript && (
            <div className="card text-center" style={{ padding: '10px 18px', background: 'var(--green-soft)', borderColor: 'var(--green-win)' }}>
              <div className="text-xs text-muted">Heard:</div>
              <div className="telugu font-bold">{transcript}</div>
            </div>
          )}
        </div>

        <div className="flex wrap gap-2 mt-2">
          <button className="btn btn-success" style={{ flex: 1 }} onClick={markPracticed}>
            <CheckCircle2 size={17} /> I Spoke It (+15 XP)
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setTranscript('');
              setStatus('');
              setIdx((i) => (i + 1) % SPEAKING_PHRASES.length);
            }}
          >
            Next <ArrowRight size={16} />
          </button>
        </div>

        {!supported && (
          <div className="flex items-center gap-2 text-xs text-muted justify-center">
            <Sparkles size={13} color="var(--purple-300)" /> Tip: Use Chrome or Edge on desktop/Android for live Telugu mic check.
          </div>
        )}
      </div>
    </div>
  );
}
