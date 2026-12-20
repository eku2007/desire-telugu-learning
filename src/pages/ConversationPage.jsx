import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MessageCircle, Trophy, RotateCcw } from 'lucide-react';
import { CONVERSATION_QUESTS } from '../data/conversations';
import { useGame } from '../context/GameContext';
import { playSfx } from '../services/audio';
import SpeakButton from '../components/SpeakButton';

export default function ConversationPage() {
  const { questId } = useParams();
  const navigate = useNavigate();
  const { state, completeQuest } = useGame();

  const activeQuest = questId ? CONVERSATION_QUESTS.find((q) => q.id === questId) : null;
  const [stepIdx, setStepIdx] = useState(0);
  const [history, setHistory] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [completed, setCompleted] = useState(false);

  if (!activeQuest) {
    return (
      <div className="animate-fade-up flex flex-col gap-5">
        <div className="page-header" style={{ marginBottom: 4 }}>
          <div className="badge badge-cyan" style={{ width: 'fit-content' }}>
            Interactive RPG Dialogues
          </div>
          <h1 className="page-title">Conversation Quests</h1>
          <p className="page-subtitle">
            Step into real Telugu scenarios and pick natural spoken replies to earn XP and coins.
          </p>
        </div>

        <div className="grid grid-3">
          {CONVERSATION_QUESTS.map((q) => {
            const done = state.completedQuests.includes(q.id);
            return (
              <div
                key={q.id}
                className="card card-interactive flex flex-col justify-between gap-4"
                style={{
                  cursor: 'pointer',
                  borderColor: done ? 'rgba(16, 185, 129, 0.45)' : undefined,
                }}
                onClick={() => {
                  setStepIdx(0);
                  setHistory([]);
                  setFeedback(null);
                  setCompleted(false);
                  navigate(`/conversation/${q.id}`);
                }}
              >
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span style={{ fontSize: '2.4rem' }}>{q.avatar}</span>
                    <span className={`badge ${done ? 'badge-green' : 'badge-cyan'}`}>
                      {done ? 'Cleared' : q.difficulty}
                    </span>
                  </div>
                  <h2 className="section-title" style={{ fontSize: '1.15rem', marginBottom: 4 }}>
                    {q.title}
                  </h2>
                  <p className="text-xs text-secondary mb-2">
                    with {q.character} • {q.role}
                  </p>
                  <p className="text-sm text-muted">{q.setting}</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold" style={{ color: 'var(--gold-xp)' }}>
                    +{q.xpReward} XP • +{q.coinReward} Coins
                  </span>
                  <span className="btn btn-primary btn-sm">
                    <MessageCircle size={14} /> {done ? 'Replay' : 'Start'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const currentStep = activeQuest.steps[stepIdx];

  const handleChoose = (opt) => {
    setFeedback({ correct: opt.correct, text: opt.feedback });
    playSfx(opt.correct ? 'correct' : 'wrong', state.settings.sfxEnabled);

    if (opt.correct) {
      setHistory((h) => [
        ...h,
        { speaker: 'npc', te: currentStep.npcTe, roman: currentStep.npcRoman, en: currentStep.npcEn },
        { speaker: 'user', te: opt.te, roman: opt.roman, en: opt.en },
      ]);
      setTimeout(() => {
        setFeedback(null);
        if (stepIdx + 1 < activeQuest.steps.length) {
          setStepIdx((i) => i + 1);
        } else {
          completeQuest(activeQuest);
          setCompleted(true);
        }
      }, 950);
    }
  };

  return (
    <div className="animate-fade-up flex flex-col gap-4" style={{ maxWidth: 740, margin: '0 auto' }}>
      <div className="flex items-center justify-between">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/conversation')}>
          <ArrowLeft size={16} /> All Quests
        </button>
        <span className="badge badge-cyan">
          Turn {Math.min(stepIdx + 1, activeQuest.steps.length)}/{activeQuest.steps.length}
        </span>
      </div>

      <div className="card" style={{ padding: 18 }}>
        <div className="flex items-center gap-3">
          <span style={{ fontSize: '2.2rem' }}>{activeQuest.avatar}</span>
          <div>
            <h1 className="section-title" style={{ fontSize: '1.25rem' }}>
              {activeQuest.title}
            </h1>
            <p className="text-xs text-muted">{activeQuest.setting}</p>
          </div>
        </div>
      </div>

      {/* Chat Transcript */}
      <div className="flex flex-col gap-3">
        {history.map((msg, i) => (
          <div
            key={i}
            style={{
              alignSelf: msg.speaker === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%',
              padding: '12px 16px',
              borderRadius: 18,
              background:
                msg.speaker === 'user'
                  ? 'linear-gradient(135deg, #7e22ce, #9333ea)'
                  : 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="telugu font-bold">{msg.te}</div>
            {state.settings.showRoman && (
              <div className="text-xs" style={{ color: msg.speaker === 'user' ? '#f3e8ff' : 'var(--purple-300)' }}>
                {msg.roman}
              </div>
            )}
            <div className="text-xs" style={{ opacity: 0.85, marginTop: 2 }}>
              {msg.en}
            </div>
          </div>
        ))}

        {/* Current NPC Prompt */}
        {!completed && currentStep && (
          <div
            className="card card-glow"
            style={{ maxWidth: '92%', borderColor: 'rgba(34, 211, 238, 0.45)' }}
          >
            <div className="flex justify-between items-start gap-3">
              <div>
                <div className="text-xs font-bold mb-1" style={{ color: 'var(--cyan-neon)' }}>
                  {activeQuest.character} says:
                </div>
                <div className="telugu" style={{ fontSize: '1.3rem', fontWeight: 700 }}>
                  {currentStep.npcTe}
                </div>
                {state.settings.showRoman && (
                  <div className="text-sm font-bold mt-1" style={{ color: 'var(--purple-300)' }}>
                    {currentStep.npcRoman}
                  </div>
                )}
                <div className="text-sm text-secondary mt-1">{currentStep.npcEn}</div>
                {state.settings.showHinglish && (
                  <div className="text-xs text-muted mt-1">Hinglish: {currentStep.npcHinglish}</div>
                )}
              </div>
              <SpeakButton text={currentStep.npcTe} roman={currentStep.npcRoman} compact />
            </div>
          </div>
        )}
      </div>

      {/* Response Options */}
      {!completed && currentStep && (
        <div className="flex flex-col gap-2">
          <div className="text-xs font-bold text-muted">Choose your reply:</div>
          {currentStep.options.map((opt, idx) => (
            <button
              key={idx}
              className="option-btn"
              style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}
              onClick={() => handleChoose(opt)}
            >
              <span className="telugu" style={{ fontSize: '1.08rem' }}>{opt.te}</span>
              {state.settings.showRoman && (
                <span className="text-xs" style={{ color: 'var(--purple-300)' }}>{opt.roman}</span>
              )}
              <span className="text-xs text-muted">{opt.en}</span>
            </button>
          ))}
          {feedback && (
            <div
              className="card text-sm font-bold"
              style={{
                padding: 12,
                background: feedback.correct ? 'var(--green-soft)' : 'var(--red-soft)',
                borderColor: feedback.correct ? 'var(--green-win)' : 'var(--red-danger)',
              }}
            >
              {feedback.correct ? '✅ ' : '❌ '}
              {feedback.text}
            </div>
          )}
        </div>
      )}

      {/* Quest Complete */}
      {completed && (
        <div className="card card-glow text-center animate-pop-in flex flex-col gap-3" style={{ padding: 28 }}>
          <Trophy size={54} color="var(--gold-xp)" style={{ margin: '0 auto' }} />
          <span className="badge badge-green" style={{ margin: '0 auto' }}>
            <CheckCircle2 size={13} /> Conversation Cleared!
          </span>
          <h2 className="page-title" style={{ fontSize: '1.6rem' }}>
            {activeQuest.title}
          </h2>
          <p className="text-secondary">
            You earned <strong>+{activeQuest.xpReward} XP</strong> and{' '}
            <strong>+{activeQuest.coinReward} Coins</strong>!
          </p>
          <div className="flex flex-col gap-2 mt-2">
            <button
              className="btn btn-primary btn-block"
              onClick={() => {
                setStepIdx(0);
                setHistory([]);
                setFeedback(null);
                setCompleted(false);
              }}
            >
              <RotateCcw size={16} /> Replay Conversation
            </button>
            <button className="btn btn-secondary btn-block" onClick={() => navigate('/conversation')}>
              More Quests
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
