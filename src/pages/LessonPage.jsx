import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getLessonById, shuffle } from '../data/curriculum';
import { playSfx } from '../services/audio';
import SpeakButton from '../components/SpeakButton';

// 9-step guided flow compressed smoothly into interactive stages:
// 0: Intro & Grammar Tip
// 1: Vocabulary Cards (Telugu + Roman + English + Hinglish + Audio)
// 2: Practical Examples
// 3: Fill-the-Blank Practice
// 4: Interactive Sentence Builder
// 5: Quick Understanding Quiz (2 questions)
// 6: Completion, XP Reward, Progress & Next Lesson Recommendation

export default function LessonPage() {
  const { worldId, lessonId } = useParams();
  const navigate = useNavigate();
  const { state, completeLesson, recordVocabAnswer } = useGame();

  const data = useMemo(() => getLessonById(worldId, lessonId), [worldId, lessonId]);
  const [step, setStep] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);

  // Fill blank state
  const [blankChoice, setBlankChoice] = useState(null);
  const [blankChecked, setBlankChecked] = useState(false);

  // Sentence builder state
  const [placedTiles, setPlacedTiles] = useState([]);
  const [sentenceChecked, setSentenceChecked] = useState(false);
  const [sentenceCorrect, setSentenceCorrect] = useState(false);

  // Quick quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState(null);
  const [quizChecked, setQuizChecked] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  const [rewarded, setRewarded] = useState(false);

  const shuffledWords = useMemo(() => {
    if (!data?.lesson?.sentenceTask) return [];
    return shuffle(
      data.lesson.sentenceTask.words.map((w, i) => ({ ...w, uid: `${i}-${w.te}` }))
    );
  }, [data]);

  const quizQuestions = useMemo(() => {
    if (!data?.lesson) return [];
    const items = data.lesson.items;
    const pool = shuffle(items).slice(0, Math.min(3, items.length));
    return pool.map((target) => {
      const distractors = shuffle(items.filter((x) => x.en !== target.en)).slice(0, 3);
      return {
        target,
        options: shuffle([target, ...distractors]),
      };
    });
  }, [data]);

  const fillOptions = useMemo(
    () => (data?.lesson?.fillBlank ? shuffle(data.lesson.fillBlank.options) : []),
    [data]
  );

  if (!data) {
    return (
      <div className="card text-center">
        <h2 className="section-title mb-2">Lesson not found</h2>
        <button className="btn btn-primary" onClick={() => navigate('/worlds')}>
          Back to Worlds
        </button>
      </div>
    );
  }

  const { world, lesson } = data;
  const lessonIdx = world.lessons.findIndex((l) => l.id === lesson.id);
  const nextLesson = world.lessons[lessonIdx + 1] || null;
  const totalSteps = 6;
  const pct = Math.round((Math.min(step, totalSteps) / totalSteps) * 100);

  const finishLesson = () => {
    if (!rewarded) {
      completeLesson(lesson);
      setRewarded(true);
    }
    setStep(6);
  };

  const currentItem = lesson.items[cardIndex];

  const availableTiles = shuffledWords.filter((w) => !placedTiles.some((p) => p.uid === w.uid));

  const checkSentence = () => {
    const built = placedTiles.map((p) => p.te).join(' ');
    const expected = lesson.sentenceTask.words.map((w) => w.te).join(' ');
    const ok = built === expected;
    setSentenceCorrect(ok);
    setSentenceChecked(true);
    playSfx(ok ? 'correct' : 'wrong', state.settings.sfxEnabled);
  };

  const checkBlank = () => {
    if (!blankChoice) return;
    const ok = blankChoice === lesson.fillBlank.answer;
    setBlankChecked(true);
    playSfx(ok ? 'correct' : 'wrong', state.settings.sfxEnabled);
  };

  const currentQuiz = quizQuestions[quizIndex];

  const handleQuizCheck = () => {
    if (!quizChoice) return;
    const ok = quizChoice.en === currentQuiz.target.en;
    setQuizChecked(true);
    if (ok) setQuizScore((s) => s + 1);
    playSfx(ok ? 'correct' : 'wrong', state.settings.sfxEnabled);
    const vIdx = lesson.items.findIndex((i) => i.te === currentQuiz.target.te);
    recordVocabAnswer(`${lesson.id}-v${vIdx}`, ok);
  };

  const handleQuizNext = () => {
    if (quizIndex + 1 < quizQuestions.length) {
      setQuizIndex((i) => i + 1);
      setQuizChoice(null);
      setQuizChecked(false);
    } else {
      finishLesson();
    }
  };

  return (
    <div className="animate-fade-up flex flex-col gap-4" style={{ maxWidth: 760, margin: '0 auto' }}>
      {/* Lesson Top Progress */}
      <div className="flex items-center gap-3">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/worlds/${world.id}`)}>
          <ArrowLeft size={16} /> Exit
        </button>
        <div className="progress-track" style={{ flex: 1 }}>
          <div className="progress-fill" style={{ width: `${pct}%`, background: world.accent }} />
        </div>
        <span className="text-xs font-bold text-secondary">
          {step < 6 ? `Step ${step + 1}/6` : 'Done!'}
        </span>
      </div>

      {/* STEP 0: Intro & Grammar Tip */}
      {step === 0 && (
        <div className="card card-glow flex flex-col gap-4" style={{ padding: 26 }}>
          <div className="flex wrap gap-2">
            <span className="badge" style={{ borderColor: world.color, color: world.color }}>
              World {world.number} • {lesson.topic}
            </span>
            <span className="badge badge-gold">+{lesson.xpReward} XP</span>
          </div>
          <h1 className="page-title">{lesson.title}</h1>
          <p style={{ fontSize: '1.05rem', color: 'var(--text-primary)' }}>{lesson.intro}</p>

          <div
            className="card"
            style={{
              background: 'rgba(147, 51, 234, 0.14)',
              borderColor: 'rgba(192, 132, 252, 0.4)',
              padding: 16,
            }}
          >
            <div className="flex items-center gap-2 font-bold text-sm mb-2" style={{ color: 'var(--purple-300)' }}>
              <Lightbulb size={17} /> Quick Grammar Tip
            </div>
            <p className="text-sm text-secondary">{lesson.grammarTip}</p>
          </div>

          <div className="text-sm text-muted">
            You will learn <strong>{lesson.items.length}</strong> essential Telugu items, explore real examples, build sentences, and test yourself.
          </div>

          <button className="btn btn-primary btn-lg btn-block" onClick={() => setStep(1)}>
            Start Learning <ArrowRight size={19} />
          </button>
        </div>
      )}

      {/* STEP 1: Flashcards (Telugu + Roman + English + Hinglish + Audio) */}
      {step === 1 && currentItem && (
        <div className="card card-glow flex flex-col gap-4" style={{ padding: 26 }}>
          <div className="flex justify-between items-center">
            <span className="badge badge-cyan">
              Card {cardIndex + 1} of {lesson.items.length}
            </span>
            <SpeakButton text={currentItem.te} roman={currentItem.roman} label="Hear It" />
          </div>

          <div
            className="text-center"
            style={{
              padding: '28px 18px',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(8, 5, 18, 0.72)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div
              className="telugu"
              style={{
                fontSize: 'clamp(2.2rem, 6vw, 3.4rem)',
                fontWeight: 700,
                color: '#fff',
                textShadow: '0 0 24px rgba(192, 132, 252, 0.45)',
              }}
            >
              {currentItem.te}
            </div>
            {state.settings.showRoman && (
              <div
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: 'var(--purple-300)',
                  marginTop: 8,
                }}
              >
                {currentItem.roman}
              </div>
            )}
            <div style={{ fontSize: '1.15rem', fontWeight: 600, marginTop: 12 }}>
              {currentItem.en}
            </div>
            {state.settings.showHinglish && (
              <div
                className="text-sm mt-3"
                style={{
                  display: 'inline-block',
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: 'rgba(251, 191, 36, 0.12)',
                  border: '1px solid rgba(251, 191, 36, 0.3)',
                  color: '#fde68a',
                }}
              >
                Hinglish: {currentItem.hinglish}
              </div>
            )}
          </div>

          {currentItem.example && (
            <div
              className="card flex wrap items-center justify-between gap-3"
              style={{ padding: 14, background: 'rgba(19, 13, 36, 0.65)' }}
            >
              <div>
                <div className="text-xs text-muted mb-1">Example in context</div>
                <div className="telugu font-bold">{currentItem.example.te}</div>
                {state.settings.showRoman && (
                  <div className="text-xs" style={{ color: 'var(--purple-300)' }}>
                    {currentItem.example.roman}
                  </div>
                )}
                <div className="text-xs text-secondary mt-1">
                  {currentItem.example.en}
                  {state.settings.showHinglish && ` • (${currentItem.example.hinglish})`}
                </div>
              </div>
              <SpeakButton text={currentItem.example.te} roman={currentItem.example.roman} compact />
            </div>
          )}

          <div className="flex justify-between gap-3">
            <button
              className="btn btn-ghost"
              disabled={cardIndex === 0}
              onClick={() => setCardIndex((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft size={16} /> Prev
            </button>
            <button
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={() => {
                if (cardIndex + 1 < lesson.items.length) setCardIndex((i) => i + 1);
                else setStep(2);
              }}
            >
              {cardIndex + 1 < lesson.items.length ? 'Next Card' : 'See Real Examples'}{' '}
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Practical Examples */}
      {step === 2 && (
        <div className="card card-glow flex flex-col gap-4" style={{ padding: 26 }}>
          <div className="badge" style={{ width: 'fit-content' }}>
            Real Spoken Examples
          </div>
          <h2 className="section-title" style={{ fontSize: '1.4rem' }}>
            Hear How Locals Actually Say It
          </h2>

          <div className="flex flex-col gap-3">
            {lesson.examples.map((ex, idx) => (
              <div
                key={idx}
                className="card flex items-center justify-between gap-3"
                style={{ padding: 16, background: 'rgba(11, 7, 22, 0.76)' }}
              >
                <div>
                  <div className="telugu" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                    {ex.te}
                  </div>
                  {state.settings.showRoman && (
                    <div className="text-sm font-bold" style={{ color: 'var(--purple-300)' }}>
                      {ex.roman}
                    </div>
                  )}
                  <div className="text-sm mt-1">{ex.en}</div>
                  {state.settings.showHinglish && (
                    <div className="text-xs text-muted mt-1">Hinglish: {ex.hinglish}</div>
                  )}
                </div>
                <SpeakButton text={ex.te} roman={ex.roman} compact />
              </div>
            ))}
          </div>

          <button className="btn btn-primary btn-lg btn-block" onClick={() => setStep(3)}>
            Try Mini Practice <ArrowRight size={18} />
          </button>
        </div>
      )}

      {/* STEP 3: Fill the Blank Practice */}
      {step === 3 && (
        <div className="card card-glow flex flex-col gap-4" style={{ padding: 26 }}>
          <span className="badge badge-gold" style={{ width: 'fit-content' }}>
            Practice 1 • Fill the Blank
          </span>
          <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
            Complete the Telugu Sentence
          </h2>

          <div
            className="text-center"
            style={{
              padding: '22px 16px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(8,5,18,0.75)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="telugu" style={{ fontSize: '1.65rem', fontWeight: 700 }}>
              {lesson.fillBlank.sentence.replace('___', blankChoice || '_____')}
            </div>
            {state.settings.showRoman && (
              <div className="text-sm mt-2" style={{ color: 'var(--purple-300)' }}>
                {lesson.fillBlank.roman}
              </div>
            )}
            <div className="text-sm text-secondary mt-2">“{lesson.fillBlank.en}”</div>
            {state.settings.showHinglish && (
              <div className="text-xs text-muted mt-1">Hint: {lesson.fillBlank.hinglish}</div>
            )}
          </div>

          <div className="grid grid-2">
            {fillOptions.map((opt) => {
              let cls = 'option-btn';
              if (blankChecked) {
                if (opt === lesson.fillBlank.answer) cls += ' correct';
                else if (opt === blankChoice) cls += ' wrong';
              } else if (opt === blankChoice) {
                cls += ' selected';
              }
              return (
                <button
                  key={opt}
                  className={cls}
                  disabled={blankChecked}
                  onClick={() => setBlankChoice(opt)}
                >
                  <span className="telugu" style={{ fontSize: '1.15rem' }}>
                    {opt}
                  </span>
                </button>
              );
            })}
          </div>

          {!blankChecked ? (
            <button
              className="btn btn-primary btn-block"
              disabled={!blankChoice}
              onClick={checkBlank}
            >
              Check Answer
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <div
                className="flex items-center gap-2 text-sm font-bold"
                style={{
                  color:
                    blankChoice === lesson.fillBlank.answer ? 'var(--green-win)' : 'var(--red-danger)',
                }}
              >
                {blankChoice === lesson.fillBlank.answer ? (
                  <>
                    <CheckCircle2 size={18} /> Spot on! Great instinct.
                  </>
                ) : (
                  <>
                    <XCircle size={18} /> Correct word: <span className="telugu">{lesson.fillBlank.answer}</span>
                  </>
                )}
              </div>
              <button className="btn btn-primary btn-block" onClick={() => setStep(4)}>
                Next: Build a Sentence <ArrowRight size={17} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* STEP 4: Interactive Sentence Builder */}
      {step === 4 && (
        <div className="card card-glow flex flex-col gap-4" style={{ padding: 26 }}>
          <span className="badge badge-cyan" style={{ width: 'fit-content' }}>
            Practice 2 • Sentence Builder
          </span>
          <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
            {lesson.sentenceTask.prompt}
          </h2>
          {state.settings.showHinglish && (
            <p className="text-sm text-muted">Hinglish: {lesson.sentenceTask.hinglish}</p>
          )}

          {/* Answer Drop Zone */}
          <div
            style={{
              minHeight: 74,
              padding: 14,
              borderRadius: 'var(--radius-md)',
              background: 'rgba(8, 5, 18, 0.8)',
              border: `2px dashed ${
                sentenceChecked
                  ? sentenceCorrect
                    ? 'var(--green-win)'
                    : 'var(--red-danger)'
                  : 'var(--border-bright)'
              }`,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              alignItems: 'center',
            }}
          >
            {placedTiles.length === 0 ? (
              <span className="text-sm text-muted">Tap the Telugu tiles below in the right order...</span>
            ) : (
              placedTiles.map((tile) => (
                <button
                  key={tile.uid}
                  className="word-tile placed"
                  disabled={sentenceChecked}
                  onClick={() => setPlacedTiles((p) => p.filter((x) => x.uid !== tile.uid))}
                >
                  <span className="telugu">{tile.te}</span>
                  {state.settings.showRoman && (
                    <span className="text-xs text-secondary">{tile.roman}</span>
                  )}
                </button>
              ))
            )}
          </div>

          {/* Word Bank */}
          <div className="flex wrap gap-2">
            {availableTiles.map((tile) => (
              <button
                key={tile.uid}
                className="word-tile"
                disabled={sentenceChecked}
                onClick={() => setPlacedTiles((p) => [...p, tile])}
              >
                <span className="telugu">{tile.te}</span>
                {state.settings.showRoman && (
                  <span className="text-xs text-muted">{tile.roman}</span>
                )}
              </button>
            ))}
          </div>

          {!sentenceChecked ? (
            <div className="flex gap-2">
              <button
                className="btn btn-ghost"
                onClick={() => setPlacedTiles([])}
                disabled={placedTiles.length === 0}
              >
                <RotateCcw size={16} /> Clear
              </button>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={availableTiles.length > 0}
                onClick={checkSentence}
              >
                Check Sentence
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div
                className="flex items-center gap-2 text-sm font-bold"
                style={{ color: sentenceCorrect ? 'var(--green-win)' : 'var(--red-danger)' }}
              >
                {sentenceCorrect ? (
                  <>
                    <CheckCircle2 size={18} /> Nailed it! Natural Telugu word order.
                  </>
                ) : (
                  <>
                    <XCircle size={18} /> Correct order:{' '}
                    <span className="telugu">
                      {lesson.sentenceTask.words.map((w) => w.te).join(' ')}
                    </span>
                  </>
                )}
              </div>
              <button className="btn btn-primary btn-block" onClick={() => setStep(5)}>
                Final Quick Check <ArrowRight size={17} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* STEP 5: Quick Understanding Quiz */}
      {step === 5 && currentQuiz && (
        <div className="card card-glow flex flex-col gap-4" style={{ padding: 26 }}>
          <div className="flex justify-between items-center">
            <span className="badge badge-gold">
              Quiz Check {quizIndex + 1}/{quizQuestions.length}
            </span>
            <SpeakButton text={currentQuiz.target.te} roman={currentQuiz.target.roman} compact />
          </div>

          <div className="text-center" style={{ padding: '18px 12px' }}>
            <div className="text-xs text-muted mb-2">What does this mean?</div>
            <div className="telugu" style={{ fontSize: '2.2rem', fontWeight: 700 }}>
              {currentQuiz.target.te}
            </div>
            {state.settings.showRoman && (
              <div style={{ color: 'var(--purple-300)', fontWeight: 600 }}>
                {currentQuiz.target.roman}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            {currentQuiz.options.map((opt, idx) => {
              let cls = 'option-btn';
              if (quizChecked) {
                if (opt.en === currentQuiz.target.en) cls += ' correct';
                else if (quizChoice?.en === opt.en) cls += ' wrong';
              } else if (quizChoice?.en === opt.en) {
                cls += ' selected';
              }
              return (
                <button
                  key={`${quizIndex}-${opt.en}`}
                  className={cls}
                  disabled={quizChecked}
                  onClick={() => setQuizChoice(opt)}
                >
                  <span className="option-key">{idx + 1}</span>
                  <span>{opt.en}</span>
                </button>
              );
            })}
          </div>

          {!quizChecked ? (
            <button
              className="btn btn-primary btn-block"
              disabled={!quizChoice}
              onClick={handleQuizCheck}
            >
              Check Answer
            </button>
          ) : (
            <button className="btn btn-success btn-block" onClick={handleQuizNext}>
              {quizIndex + 1 < quizQuestions.length ? 'Next Question' : 'Claim Lesson Rewards'}{' '}
              <ArrowRight size={17} />
            </button>
          )}
        </div>
      )}

      {/* STEP 6: Completion, XP Reward & Next Lesson Recommendation */}
      {step === 6 && (
        <div className="card card-glow text-center flex flex-col gap-4" style={{ padding: 32 }}>
          <div style={{ fontSize: '3.6rem' }} className="animate-float">
            <Trophy size={60} color="var(--gold-xp)" style={{ margin: '0 auto' }} />
          </div>
          <div className="badge badge-green" style={{ margin: '0 auto' }}>
            <Sparkles size={13} /> Lesson Complete!
          </div>
          <h1 className="page-title">{lesson.title}</h1>
          <p className="text-secondary">
            Quiz Score: <strong>{quizScore}/{quizQuestions.length}</strong> • Added{' '}
            <strong>{lesson.items.length}</strong> words to your Vocabulary Vault!
          </p>

          <div className="grid grid-2" style={{ maxWidth: 360, margin: '6px auto', width: '100%' }}>
            <div className="card" style={{ padding: 14 }}>
              <div className="text-xs text-muted">XP Earned</div>
              <div className="font-display font-bold" style={{ fontSize: '1.5rem', color: 'var(--purple-300)' }}>
                +{lesson.xpReward}
              </div>
            </div>
            <div className="card" style={{ padding: 14 }}>
              <div className="text-xs text-muted">Coins Earned</div>
              <div className="font-display font-bold" style={{ fontSize: '1.5rem', color: 'var(--gold-xp)' }}>
                +{lesson.coinReward}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 mt-2" style={{ maxWidth: 380, margin: '0 auto', width: '100%' }}>
            {nextLesson ? (
              <button
                className="btn btn-primary btn-lg btn-block"
                onClick={() => {
                  setStep(0);
                  setCardIndex(0);
                  setBlankChoice(null);
                  setBlankChecked(false);
                  setPlacedTiles([]);
                  setSentenceChecked(false);
                  setQuizIndex(0);
                  setQuizChoice(null);
                  setQuizChecked(false);
                  setQuizScore(0);
                  setRewarded(false);
                  navigate(`/lesson/${world.id}/${nextLesson.id}`);
                }}
              >
                Next: {nextLesson.title} <ArrowRight size={18} />
              </button>
            ) : (
              <button
                className="btn btn-danger btn-lg btn-block"
                onClick={() => navigate(`/play/boss/${world.id}`)}
              >
                Challenge {world.bossTitle}! <ArrowRight size={18} />
              </button>
            )}
            <button className="btn btn-secondary btn-block" onClick={() => navigate(`/worlds/${world.id}`)}>
              Back to {world.title}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
