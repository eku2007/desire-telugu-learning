import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Heart,
  RotateCcw,
  Swords,
  Trophy,
  Flame,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  ALL_LESSONS,
  ALL_VOCAB,
  getWorldById,
  isWorldUnlocked,
  shuffle,
} from '../data/curriculum';
import { playSfx } from '../services/audio';
import SpeakButton from '../components/SpeakButton';
import NoHeartsModal from '../components/NoHeartsModal';

function getVocabPool(worldId, state) {
  if (worldId) {
    const worldVocab = ALL_VOCAB.filter((v) => v.worldId === worldId);
    if (worldVocab.length >= 4) return worldVocab;
  }
  // Prefer vocab from unlocked worlds + spaced-revision missed items
  const learnedIds = new Set(state.masteredVocab);
  const pool = ALL_VOCAB.filter(
    (v) => learnedIds.has(v.id) || v.worldNumber <= 2
  );
  return pool.length >= 6 ? pool : ALL_VOCAB.slice(0, 18);
}

function getLessonPool(worldId, state) {
  if (worldId) {
    const wl = ALL_LESSONS.filter((l) => l.worldId === worldId);
    if (wl.length > 0) return wl;
  }
  const done = new Set(state.completedLessons);
  const pool = ALL_LESSONS.filter((l) => done.has(l.id) || l.worldNumber <= 2);
  return pool.length > 0 ? pool : ALL_LESSONS.slice(0, 6);
}

export default function GameArenaPage() {
  const { mode = 'quiz', worldId } = useParams();
  const navigate = useNavigate();
  const { state, awardXPAndCoins, loseHeart, defeatBoss, recordVocabAnswer, pushToast } = useGame();

  const world = worldId ? getWorldById(worldId) : null;
  const isBoss = mode === 'boss';
  const isDaily = mode === 'daily';

  const [sessionSeed, setSessionSeed] = useState(1);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [choice, setChoice] = useState(null);
  const [checked, setChecked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [earned, setEarned] = useState({ xp: 0, coins: 0, bossWon: false });

  // Word Match state
  const [selectedTe, setSelectedTe] = useState(null);
  const [selectedEn, setSelectedEn] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [matchWrong, setMatchWrong] = useState(false);
  const [matchMistakes, setMatchMistakes] = useState(0);

  // Sentence Builder state
  const [placed, setPlaced] = useState([]);

  // Reset session state whenever switching game mode or world via route
  useEffect(() => {
    setIdx(0);
    setScore(0);
    setCombo(0);
    setChoice(null);
    setChecked(false);
    setPlaced([]);
    setMatchedIds([]);
    setSelectedTe(null);
    setSelectedEn(null);
    setMatchWrong(false);
    setMatchMistakes(0);
    setFinished(false);
    setEarned({ xp: 0, coins: 0, bossWon: false, mistakes: 0 });
  }, [mode, worldId]);

  // Check world lock for boss
  const bossLocked = isBoss && world && !isWorldUnlocked(world, state.xp, state.defeatedBosses);

  // Build questions for the active mode
  const questions = useMemo(() => {
    const vocabPool = getVocabPool(worldId, state);
    const lessonPool = getLessonPool(worldId, state);

    // Spaced revision sorting for Daily Challenge
    const sortedForRevision = [...vocabPool].sort((a, b) => {
      const ra = state.reviewQueue[a.id] || { box: 0, misses: 0 };
      const rb = state.reviewQueue[b.id] || { box: 0, misses: 0 };
      if (rb.misses !== ra.misses) return rb.misses - ra.misses;
      return ra.box - rb.box;
    });

    if (mode === 'match') {
      return shuffle(vocabPool).slice(0, 6);
    }

    if (mode === 'sentence') {
      return shuffle(lessonPool.filter((l) => l.sentenceTask)).slice(0, 5).map((l) => ({
        kind: 'sentence',
        prompt: l.sentenceTask.prompt,
        en: l.sentenceTask.en,
        hinglish: l.sentenceTask.hinglish,
        answerWords: l.sentenceTask.words,
        shuffledTiles: shuffle(l.sentenceTask.words.map((w, i) => ({ ...w, uid: `${l.id}-${i}` }))),
      }));
    }

    if (mode === 'fill') {
      return shuffle(lessonPool.filter((l) => l.fillBlank)).slice(0, 5).map((l) => ({
        kind: 'fill',
        sentence: l.fillBlank.sentence,
        roman: l.fillBlank.roman,
        en: l.fillBlank.en,
        hinglish: l.fillBlank.hinglish,
        answer: l.fillBlank.answer,
        options: shuffle(l.fillBlank.options),
      }));
    }

    if (isBoss) {
      const mcq = shuffle(vocabPool).slice(0, 5).map((target) => {
        const distractors = shuffle(ALL_VOCAB.filter((x) => x.en !== target.en)).slice(0, 3);
        return { kind: 'mcq', target, options: shuffle([target, ...distractors]) };
      });
      const fills = shuffle(lessonPool.filter((l) => l.fillBlank)).slice(0, 2).map((l) => ({
        kind: 'fill',
        sentence: l.fillBlank.sentence,
        roman: l.fillBlank.roman,
        en: l.fillBlank.en,
        hinglish: l.fillBlank.hinglish,
        answer: l.fillBlank.answer,
        options: shuffle(l.fillBlank.options),
      }));
      const sents = shuffle(lessonPool.filter((l) => l.sentenceTask)).slice(0, 1).map((l) => ({
        kind: 'sentence',
        prompt: l.sentenceTask.prompt,
        en: l.sentenceTask.en,
        hinglish: l.sentenceTask.hinglish,
        answerWords: l.sentenceTask.words,
        shuffledTiles: shuffle(l.sentenceTask.words.map((w, i) => ({ ...w, uid: `${l.id}-${i}` }))),
      }));
      return [...mcq, ...fills, ...sents];
    }

    // Quiz Battle & Daily Challenge
    const source = isDaily ? sortedForRevision.slice(0, 7) : shuffle(vocabPool).slice(0, 6);
    return source.map((target) => {
      const distractors = shuffle(ALL_VOCAB.filter((x) => x.en !== target.en)).slice(0, 3);
      return { kind: 'mcq', target, options: shuffle([target, ...distractors]) };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, worldId, sessionSeed]);

  const matchRightOrder = useMemo(() => {
    if (mode !== 'match') return [];
    return shuffle(questions);
  }, [mode, questions]);

  const titleMap = {
    match: 'Word Match',
    quiz: 'Quiz Battle',
    sentence: 'Sentence Builder',
    fill: 'Fill the Blank',
    daily: 'Daily Challenge',
    boss: world ? `Boss: ${world.bossTitle}` : 'Boss Battle',
  };

  if (bossLocked) {
    return (
      <div className="card text-center" style={{ maxWidth: 520, margin: '40px auto', padding: 30 }}>
        <h2 className="section-title mb-2">World Locked</h2>
        <p className="text-muted mb-4">
          Earn more XP and defeat the previous World Boss to unlock {world.title}.
        </p>
        <button className="btn btn-primary" onClick={() => navigate('/worlds')}>
          Back to Worlds Map
        </button>
      </div>
    );
  }

  if (state.hearts <= 0 && !finished) {
    return <NoHeartsModal />;
  }

  const completeSession = (finalScore, total, extraMistakes = 0) => {
    const attempts = total + extraMistakes;
    const pct = attempts > 0 ? Math.round((finalScore / attempts) * 100) : 0;
    if (isBoss && world) {
      if (pct >= world.bossPassScore) {
        defeatBoss(world);
        setEarned({ xp: world.bossRewardXP, coins: world.bossRewardCoins, bossWon: true, pct, mistakes: extraMistakes });
      } else {
        const xp = 35;
        awardXPAndCoins(xp, 10, { game: true });
        setEarned({ xp, coins: 10, bossWon: false, pct, mistakes: extraMistakes });
      }
    } else {
      const baseXP = isDaily ? 55 : mode === 'sentence' ? 45 : 35;
      const xp = baseXP + finalScore * 6;
      const coins = 12 + finalScore * 4;
      awardXPAndCoins(xp, coins, { game: true });
      pushToast({
        kind: 'success',
        icon: '🎮',
        title: `${titleMap[mode]} Cleared!`,
        message: `+${xp} XP • +${coins} Coins`,
      });
      setEarned({ xp, coins, bossWon: false, pct, mistakes: extraMistakes });
    }
    setFinished(true);
  };

  // Word Match handler
  const tryMatch = (teItem, enItem) => {
    if (!teItem || !enItem) return;
    if (teItem.id === enItem.id) {
      playSfx('correct', state.settings.sfxEnabled);
      recordVocabAnswer(teItem.id, true);
      const nextMatched = [...matchedIds, teItem.id];
      setMatchedIds(nextMatched);
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
      setSelectedTe(null);
      setSelectedEn(null);
      if (nextMatched.length === questions.length) {
        const mistakesSnapshot = matchMistakes;
        setTimeout(() => completeSession(questions.length, questions.length, mistakesSnapshot), 350);
      }
    } else {
      playSfx('wrong', state.settings.sfxEnabled);
      recordVocabAnswer(teItem.id, false);
      loseHeart();
      setCombo(0);
      setMatchMistakes((m) => m + 1);
      setMatchWrong(true);
      setTimeout(() => {
        setMatchWrong(false);
        setSelectedTe(null);
        setSelectedEn(null);
      }, 650);
    }
  };

  const restart = () => {
    setSessionSeed((s) => s + 1);
    setIdx(0);
    setScore(0);
    setCombo(0);
    setChoice(null);
    setChecked(false);
    setPlaced([]);
    setMatchedIds([]);
    setSelectedTe(null);
    setSelectedEn(null);
    setMatchMistakes(0);
    setFinished(false);
  };

  // Completion Screen
  if (finished) {
    const passedBoss = isBoss && earned.bossWon;
    return (
      <div className="card card-glow text-center animate-pop-in flex flex-col gap-4" style={{ maxWidth: 540, margin: '24px auto', padding: 32 }}>
        <div style={{ fontSize: '3.4rem' }}>
          {isBoss && !passedBoss ? '⚔️' : <Trophy size={58} color="var(--gold-xp)" style={{ margin: '0 auto' }} />}
        </div>
        <span className={`badge ${isBoss && !passedBoss ? 'badge-red' : 'badge-green'}`} style={{ margin: '0 auto' }}>
          {isBoss
            ? passedBoss
              ? 'Boss Defeated — Next World Unlocked!'
              : `Need ${world?.bossPassScore || 70}% to defeat boss`
            : 'Game Complete'}
        </span>
        <h1 className="page-title">{titleMap[mode]}</h1>
        <p className="text-secondary">
          Accuracy: <strong>{earned.pct}%</strong> ({score}/{questions.length}
          {mode === 'match' && earned.mistakes > 0 ? ` • ${earned.mistakes} ${earned.mistakes === 1 ? 'mistake' : 'mistakes'}` : ''})
        </p>

        <div className="grid grid-2" style={{ maxWidth: 340, margin: '4px auto', width: '100%' }}>
          <div className="card" style={{ padding: 14 }}>
            <div className="text-xs text-muted">XP Earned</div>
            <div className="font-display font-bold" style={{ fontSize: '1.5rem', color: 'var(--purple-300)' }}>
              +{earned.xp}
            </div>
          </div>
          <div className="card" style={{ padding: 14 }}>
            <div className="text-xs text-muted">Coins Earned</div>
            <div className="font-display font-bold" style={{ fontSize: '1.5rem', color: 'var(--gold-xp)' }}>
              +{earned.coins}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-2">
          <button className="btn btn-primary btn-lg btn-block" onClick={restart}>
            <RotateCcw size={17} /> {isBoss && !passedBoss ? 'Retry Boss Battle' : 'Play Again'}
          </button>
          <button className="btn btn-secondary btn-block" onClick={() => navigate(passedBoss ? '/worlds' : '/games')}>
            {passedBoss ? 'Open Next World' : 'Back to Game Arena'}
          </button>
        </div>
      </div>
    );
  }

  // Word Match Board
  if (mode === 'match') {
    const pct = Math.round((matchedIds.length / questions.length) * 100);
    return (
      <div className="animate-fade-up flex flex-col gap-4" style={{ maxWidth: 780, margin: '0 auto' }}>
        <div className="flex items-center gap-3">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/games')}>
            <ArrowLeft size={16} /> Exit
          </button>
          <div className="progress-track" style={{ flex: 1 }}>
            <div className="progress-fill cyan" style={{ width: `${pct}%` }} />
          </div>
          <span className="stat-pill hearts">
            <Heart size={14} fill="currentColor" /> {state.hearts}
          </span>
        </div>

        <div className="card card-glow">
          <div className="flex wrap justify-between items-center gap-2 mb-3">
            <div>
              <h1 className="section-title" style={{ fontSize: '1.35rem' }}>
                Word Match
              </h1>
              <p className="text-xs text-muted">Tap a Telugu word on the left, then its matching English meaning on the right.</p>
            </div>
            {combo >= 2 && (
              <span className="badge badge-gold">
                <Flame size={12} /> {combo}x Combo
              </span>
            )}
          </div>

          {matchWrong && (
            <div
              className="card flex items-center gap-2 text-sm font-bold mb-3"
              style={{
                padding: '10px 14px',
                background: 'var(--red-soft)',
                borderColor: 'var(--red-danger)',
                color: '#fda4af',
              }}
            >
              <XCircle size={17} /> Not a match — try again! (-1 heart)
            </div>
          )}

          <div className={`grid grid-2 ${matchWrong ? 'animate-shake' : ''}`} style={{ gap: 14 }}>
            <div className="flex flex-col gap-2">
              {questions.map((item) => {
                const isDone = matchedIds.includes(item.id);
                const isSel = selectedTe?.id === item.id;
                return (
                  <button
                    key={item.id}
                    className={`option-btn ${isDone ? 'correct' : isSel ? 'selected' : ''}`}
                    style={{ opacity: isDone ? 0.45 : 1, justifyContent: 'space-between' }}
                    disabled={isDone}
                    onClick={() => {
                      setSelectedTe(item);
                      if (selectedEn) tryMatch(item, selectedEn);
                    }}
                  >
                    <div>
                      <div className="telugu" style={{ fontSize: '1.15rem' }}>{item.te}</div>
                      {state.settings.showRoman && (
                        <div className="text-xs" style={{ color: 'var(--purple-300)' }}>{item.roman}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2">
              {matchRightOrder.map((item) => {
                const isDone = matchedIds.includes(item.id);
                const isSel = selectedEn?.id === item.id;
                return (
                  <button
                    key={item.id}
                    className={`option-btn ${isDone ? 'correct' : isSel ? 'selected' : ''}`}
                    style={{ opacity: isDone ? 0.45 : 1, minHeight: 62 }}
                    disabled={isDone}
                    onClick={() => {
                      setSelectedEn(item);
                      if (selectedTe) tryMatch(selectedTe, item);
                    }}
                  >
                    <span>{item.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Question-by-question Arena (Quiz, Fill, Sentence, Daily, Boss)
  const q = questions[idx];
  const pct = Math.round((idx / questions.length) * 100);

  const checkAnswer = () => {
    let ok = false;
    if (q.kind === 'mcq') {
      if (!choice) return;
      ok = choice.en === q.target.en;
      recordVocabAnswer(q.target.id, ok);
    } else if (q.kind === 'fill') {
      if (!choice) return;
      ok = choice === q.answer;
    } else if (q.kind === 'sentence') {
      const built = placed.map((p) => p.te).join(' ');
      const expected = q.answerWords.map((w) => w.te).join(' ');
      ok = built === expected;
    }

    setChecked(true);
    if (ok) {
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
      playSfx('correct', state.settings.sfxEnabled);
    } else {
      setCombo(0);
      loseHeart();
      playSfx('wrong', state.settings.sfxEnabled);
    }
  };

  const nextQuestion = () => {
    const isLast = idx + 1 >= questions.length;
    if (isLast) {
      completeSession(score, questions.length);
    } else {
      setIdx((i) => i + 1);
      setChoice(null);
      setChecked(false);
      setPlaced([]);
    }
  };

  const isAnswerCorrect = () => {
    if (q.kind === 'mcq') return choice?.en === q.target.en;
    if (q.kind === 'fill') return choice === q.answer;
    if (q.kind === 'sentence') {
      return placed.map((p) => p.te).join(' ') === q.answerWords.map((w) => w.te).join(' ');
    }
    return false;
  };

  return (
    <div className="animate-fade-up flex flex-col gap-4" style={{ maxWidth: 740, margin: '0 auto' }}>
      <div className="flex items-center gap-3">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/games')}>
          <ArrowLeft size={16} /> Exit
        </button>
        <div className="progress-track" style={{ flex: 1 }}>
          <div className={`progress-fill ${isBoss ? 'boss' : ''}`} style={{ width: `${pct}%` }} />
        </div>
        <span className="stat-pill hearts">
          <Heart size={14} fill="currentColor" /> {state.hearts}
        </span>
      </div>

      <div className={`card ${isBoss ? 'card-boss' : 'card-glow'} flex flex-col gap-4`} style={{ padding: 26 }}>
        <div className="flex wrap justify-between items-center gap-2">
          <span className={`badge ${isBoss ? 'badge-red' : isDaily ? 'badge-gold' : ''}`}>
            {isBoss && <Swords size={12} />} {titleMap[mode]} • {idx + 1}/{questions.length}
          </span>
          {combo >= 2 && (
            <span className="badge badge-gold">
              <Flame size={12} /> {combo}x Streak
            </span>
          )}
        </div>

        {/* MCQ Renderer */}
        {q.kind === 'mcq' && (
          <>
            <div className="text-center" style={{ padding: '20px 12px' }}>
              <div className="text-xs text-muted mb-2">Select the correct English meaning</div>
              <div className="telugu" style={{ fontSize: 'clamp(2rem, 5vw, 2.8rem)', fontWeight: 700 }}>
                {q.target.te}
              </div>
              {state.settings.showRoman && (
                <div style={{ color: 'var(--purple-300)', fontWeight: 700, fontSize: '1.1rem', marginTop: 4 }}>
                  {q.target.roman}
                </div>
              )}
              <div className="mt-3">
                <SpeakButton text={q.target.te} roman={q.target.roman} label="Listen" />
              </div>
            </div>

            <div className="grid grid-2">
              {q.options.map((opt, i) => {
                let cls = 'option-btn';
                if (checked) {
                  if (opt.en === q.target.en) cls += ' correct';
                  else if (choice?.en === opt.en) cls += ' wrong';
                } else if (choice?.en === opt.en) cls += ' selected';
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
          </>
        )}

        {/* Fill-the-Blank Renderer */}
        {q.kind === 'fill' && (
          <>
            <div
              className="text-center"
              style={{
                padding: '22px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(8,5,18,0.72)',
              }}
            >
              <div className="telugu" style={{ fontSize: '1.7rem', fontWeight: 700 }}>
                {q.sentence.replace('___', choice || '_____')}
              </div>
              {state.settings.showRoman && (
                <div className="text-sm mt-2" style={{ color: 'var(--purple-300)' }}>
                  {q.roman}
                </div>
              )}
              <div className="text-sm text-secondary mt-2">“{q.en}”</div>
              {state.settings.showHinglish && (
                <div className="text-xs text-muted mt-1">{q.hinglish}</div>
              )}
            </div>
            <div className="grid grid-2">
              {q.options.map((opt) => {
                let cls = 'option-btn';
                if (checked) {
                  if (opt === q.answer) cls += ' correct';
                  else if (choice === opt) cls += ' wrong';
                } else if (choice === opt) cls += ' selected';
                return (
                  <button
                    key={opt}
                    className={cls}
                    disabled={checked}
                    onClick={() => setChoice(opt)}
                  >
                    <span className="telugu" style={{ fontSize: '1.15rem' }}>{opt}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Sentence Builder Renderer */}
        {q.kind === 'sentence' && (
          <>
            <div>
              <h2 className="section-title" style={{ fontSize: '1.3rem' }}>
                {q.prompt}
              </h2>
              {state.settings.showHinglish && (
                <p className="text-sm text-muted">Hinglish: {q.hinglish}</p>
              )}
            </div>
            <div
              style={{
                minHeight: 72,
                padding: 14,
                borderRadius: 'var(--radius-md)',
                background: 'rgba(8,5,18,0.78)',
                border: '2px dashed var(--border-bright)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              {placed.length === 0 ? (
                <span className="text-sm text-muted">Tap tiles below to construct the Telugu sentence...</span>
              ) : (
                placed.map((t) => (
                  <button
                    key={t.uid}
                    className="word-tile placed"
                    disabled={checked}
                    onClick={() => setPlaced((p) => p.filter((x) => x.uid !== t.uid))}
                  >
                    <span className="telugu">{t.te}</span>
                    {state.settings.showRoman && <span className="text-xs text-secondary">{t.roman}</span>}
                  </button>
                ))
              )}
            </div>
            <div className="flex wrap gap-2">
              {q.shuffledTiles
                .filter((t) => !placed.some((p) => p.uid === t.uid))
                .map((t) => (
                  <button
                    key={t.uid}
                    className="word-tile"
                    disabled={checked}
                    onClick={() => setPlaced((p) => [...p, t])}
                  >
                    <span className="telugu">{t.te}</span>
                    {state.settings.showRoman && <span className="text-xs text-muted">{t.roman}</span>}
                  </button>
                ))}
            </div>
          </>
        )}

        {/* Action & Feedback */}
        {!checked ? (
          q.kind === 'sentence' ? (
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-ghost btn-lg"
                disabled={placed.length === 0}
                onClick={() => setPlaced([])}
              >
                <RotateCcw size={16} /> Clear
              </button>
              <button
                className="btn btn-primary btn-lg"
                style={{ flex: 1 }}
                disabled={placed.length !== q.answerWords.length}
                onClick={checkAnswer}
              >
                Check Answer
              </button>
            </div>
          ) : (
            <button
              className="btn btn-primary btn-lg btn-block"
              disabled={!choice}
              onClick={checkAnswer}
            >
              Check Answer
            </button>
          )
        ) : (
          <div className="flex flex-col gap-3">
            <div
              className="card flex items-center gap-3"
              style={{
                padding: 14,
                background: isAnswerCorrect() ? 'var(--green-soft)' : 'var(--red-soft)',
                borderColor: isAnswerCorrect() ? 'var(--green-win)' : 'var(--red-danger)',
              }}
            >
              {isAnswerCorrect() ? (
                <CheckCircle2 size={22} color="var(--green-win)" />
              ) : (
                <XCircle size={22} color="var(--red-danger)" />
              )}
              <div className="text-sm">
                <div className="font-bold">
                  {isAnswerCorrect() ? 'Awesome! Correct!' : 'Not quite right'}
                </div>
                {!isAnswerCorrect() && (
                  <div className="text-xs text-secondary mt-1">
                    Answer:{' '}
                    {q.kind === 'mcq' && (
                      <>
                        <span className="telugu">{q.target.te}</span> — {q.target.en}
                      </>
                    )}
                    {q.kind === 'fill' && <span className="telugu">{q.answer}</span>}
                    {q.kind === 'sentence' && (
                      <span className="telugu">{q.answerWords.map((w) => w.te).join(' ')}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
            <button className="btn btn-success btn-lg btn-block" onClick={nextQuestion}>
              {idx + 1 >= questions.length ? 'Finish & See Score' : 'Next Question'}{' '}
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
