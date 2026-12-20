import { useMemo, useState } from 'react';
import { Search, CheckCircle2, BookOpen } from 'lucide-react';
import { ALL_VOCAB, WORLDS } from '../data/curriculum';
import { useGame } from '../context/GameContext';
import SpeakButton from '../components/SpeakButton';

export default function VocabularyPage() {
  const { state } = useGame();
  const [query, setQuery] = useState('');
  const [worldFilter, setWorldFilter] = useState('all');
  const [onlyMastered, setOnlyMastered] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_VOCAB.filter((item) => {
      if (worldFilter !== 'all' && item.worldId !== worldFilter) return false;
      if (onlyMastered && !state.masteredVocab.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.te.toLowerCase().includes(q) ||
        item.roman.toLowerCase().includes(q) ||
        item.en.toLowerCase().includes(q) ||
        item.hinglish.toLowerCase().includes(q)
      );
    });
  }, [query, worldFilter, onlyMastered, state.masteredVocab]);

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div className="badge" style={{ width: 'fit-content' }}>
          <BookOpen size={12} /> {state.masteredVocab.length}/{ALL_VOCAB.length} Collected
        </div>
        <h1 className="page-title">Vocabulary Vault</h1>
        <p className="page-subtitle">
          Every Telugu word you learn is stored here with pronunciation, Hinglish notes, and instant audio.
        </p>
      </div>

      <div className="card flex wrap gap-3 items-center" style={{ padding: 14 }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search
            size={17}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            className="input"
            style={{ paddingLeft: 38 }}
            placeholder="Search Telugu, Roman, English or Hinglish..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="select"
          style={{ width: 'auto', minWidth: 170 }}
          value={worldFilter}
          onChange={(e) => setWorldFilter(e.target.value)}
        >
          <option value="all">All 7 Worlds</option>
          {WORLDS.map((w) => (
            <option key={w.id} value={w.id}>
              World {w.number}: {w.title}
            </option>
          ))}
        </select>
        <button
          className={`btn btn-sm ${onlyMastered ? 'btn-success' : 'btn-ghost'}`}
          onClick={() => setOnlyMastered((v) => !v)}
        >
          <CheckCircle2 size={15} /> Collected Only
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center text-muted" style={{ padding: 40 }}>
          No matching vocabulary found. Try another search or clear the filter!
        </div>
      ) : (
        <div className="grid grid-3">
          {filtered.map((item) => {
            const mastered = state.masteredVocab.includes(item.id);
            return (
              <div
                key={item.id}
                className="card flex flex-col justify-between gap-3"
                style={{
                  padding: 16,
                  borderColor: mastered ? 'rgba(16, 185, 129, 0.42)' : undefined,
                }}
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className="badge">W{item.worldNumber} • {item.topic}</span>
                    <SpeakButton text={item.te} roman={item.roman} compact />
                  </div>
                  <div className="telugu font-bold" style={{ fontSize: '1.55rem' }}>
                    {item.te}
                  </div>
                  {state.settings.showRoman && (
                    <div className="text-sm font-bold" style={{ color: 'var(--purple-300)' }}>
                      {item.roman}
                    </div>
                  )}
                  <div className="font-bold text-sm mt-2">{item.en}</div>
                  {state.settings.showHinglish && (
                    <div className="text-xs text-muted mt-1">{item.hinglish}</div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-muted">{item.lessonTitle}</span>
                  {mastered && (
                    <span className="flex items-center gap-1 font-bold" style={{ color: 'var(--green-win)' }}>
                      <CheckCircle2 size={13} /> Learned
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
