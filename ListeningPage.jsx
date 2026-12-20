import { useMemo, useState } from 'react';
import { Volume2, CheckCircle2, XCircle, ArrowRight, RotateCcw, Headphones } from 'lucide-react';
import { ALL_VOCAB, shuffle } from '../data/curriculum';
import { speakTelugu, playSfx, getTeluguVoices } from '../services/audio';
import { useGame } from '../context/GameContext';

export default function ListeningPage() {
  const { state, awardXPAndCoins, recordVocabAnswer, pushToast } = useGame();
  const [seed, setSeed] = useState(1);
  const [idx, setIdx] = useState(0);
  const [choice, setChoice] = useState(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [revealText, setRevealText] = useState(false);
  const [done, setDone] = useState(false);

  const hasNativeTeluguVoice = getTeluguVoices().length > 0;

  const questions = useMemo(() => {
    const pool = ALL_VOCAB.filter((v) => v.worldNumber <= 3);
    const chosen = shuffle(pool).slice(0, 6);
    return chosen.map((target) => {
      const distractors = shuffle(pool.filter((x) => x.en !== target.en)).slice(0, 3);
      return { target, options: shuffle([target, ...distractors]) };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);

  const current = questions[idx];

  const playAudio = async (rate = 0.85) => {
    setPlaying(true);
    await speakTelugu(current.target.te, rate, current.target.roman);
    setPlaying(false);
  };

  const handleCheck = () => {
    if (!choice) return;
    const ok = choice.en === current.target.en;
    setChecked(true);
    setRevealText(true);
    if (ok) setScore((s) => s + 1);
    playSfx(ok ? 'correct' : 'wrong', state.settings.sfxEnabled);
    recordVocabAnswer(current.target.id, ok);
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      const xp = 35 + score * 6;
      const coins = 12 + score * 3;
      awardXPAndCoins(xp, coins, { game: true });
      pushToast({ kind: 'success', icon: '🎧', title: 'Listening Session Done!', message: `+${xp} XP • +${coins} Coins` });
      setDone(true);
    } else {
      setIdx((i) => i + 1);
      setChoice(null);
      setChecked(false);
      setRevealText(false);
    }
  };

  const restart = () => {
    setSeed((s) => s + 1);
    setIdx(0);
    setChoice(null);
    setChecked(false);
    setScore(0);
    setRevealText(false);
    setDone(false);
  };

  return (
    <div className="animate-fade-up flex flex-col gap-5" style={{ maxWidth: 700, margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div className="badge badge-cyan" style={{ width: 'fit-content' }}>
          <Headphones size={12} /> Listening Comprehension Lab
        </div>
        <h1 className="page-title">Listening Challenge</h1>
        <p className="page-subtitle">
          Train your ear! Play the Telugu phrase at normal or slow speed, then choose what you heard.
        </p>
      </div>

      {!hasNativeTeluguVoice && (
        <div
          className="card text-xs text-secondary"
          style={{
            padding: '10px 14px',
            background: 'rgba(251, 191, 36, 0.1)',
            borderColor: 'rgba(251, 191, 36, 0.35)',
          }}
        >
          Note: Your browser does not list a native <code>te-IN</code> voice, so phonetic audio fallback is active. You can also tap “Peek Hint” if needed.
        </div>
      )}

      {done ? (
        <div className="card card-glow text-center flex flex-col gap-4" style={{ padding: 30 }}>
          <div style={{ fontSize: '3.2rem' }}>🎧</div>
          <h2 className="page-title">Session Complete!</h2>
          <p className="text-secondary">
            You got <strong>{score}/{questions.length}</strong> listening challenges right!
          </p>
          <button className="btn btn-primary btn-lg" onClick={restart}>
            <RotateCcw size={17} /> Practice Another Round
          </button>
        </div>
      ) : (
        <div className="card card-glow flex flex-col gap-4" style={{ padding: 26 }}>
          <div className="flex justify-between items-center">
            <span className="badge">
              Track {idx + 1} of {questions.length}
            </span>
            <span className="text-xs text-muted">Score: {score}</span>
          </div>

          <div
            className="text-center flex flex-col items-center gap-3"
            style={{
              padding: '28px 16px',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(8, 5, 18, 0.78)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <button
              className="btn btn-primary"
              style={{
                width: 82,
                height: 82,
                borderRadius: '50%',
                animation: playing ? 'pulseGlow 1s infinite' : undefined,
              }}
              onClick={() => playAudio(0.88)}
              aria-label="Play Telugu audio"
            >
              <Volume2 size={34} />
            </button>

            <div className="flex gap-2">
              <button className="btn btn-secondary btn-sm" onClick={() => playAudio(0.88)}>
                Play Normal
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => playAudio(0.58)}>
                Play Slow (0.6x)
              </button>
              {!revealText && (
                <button className="btn btn-ghost btn-sm" onClick={() => setRevealText(true)}>
                  Peek Hint
                </button>
              )}
            </div>

            {revealText && (
              <div className="mt-2">
                <div className="telugu font-bold" style={{ fontSize: '1.45rem' }}>
                  {current.target.te}
                </div>
                {state.settings.showRoman && (
                  <div className="text-sm" style={{ color: 'var(--purple-300)' }}>
                    {current.target.roman}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-2">
            {current.options.map((opt, i) => {
              let cls = 'option-btn';
              if (checked) {
                if (opt.en === current.target.en) cls += ' correct';
                else if (choice?.en === opt.en) cls += ' wrong';
              } else if (choice?.en === opt.en) {
                cls += ' selected';
              }
              return (
                <button
                  key={opt.en}
                  className={cls}
                  disabled={checked}
                  onClick={() => setChoice(opt)}
                >
                  <span className="option-key">{i + 1}</span>
                  <span>{opt.en}</span>
                </button>
              );
            })}
          </div>

          {!checked ? (
            <button className="btn btn-primary btn-lg btn-block" disabled={!choice} onClick={handleCheck}>
              Check Answer
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <div
                className="flex items-center gap-2 text-sm font-bold"
                style={{
                  color: choice?.en === current.target.en ? 'var(--green-win)' : 'var(--red-danger)',
                }}
              >
                {choice?.en === current.target.en ? (
                  <>
                    <CheckCircle2 size={18} /> Sharp ears! That was exact.
                  </>
                ) : (
                  <>
                    <XCircle size={18} /> It meant: {current.target.en} ({current.target.hinglish})
                  </>
                )}
              </div>
              <button className="btn btn-success btn-block" onClick={handleNext}>
                {idx + 1 >= questions.length ? 'Finish Session' : 'Next Track'} <ArrowRight size={17} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
