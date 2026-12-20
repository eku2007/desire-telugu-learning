import { Heart, Coins } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { HEART_REFILL_COST } from '../data/gamification';

export default function NoHeartsModal() {
  const { state, refillHearts } = useGame();
  const navigate = useNavigate();

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div style={{ fontSize: '3.2rem', marginBottom: 8 }}>💔</div>
        <h2 className="page-title" style={{ fontSize: '1.6rem', marginBottom: 8 }}>
          Out of Hearts!
        </h2>
        <p className="text-muted mb-4">
          Hearts refill automatically every 15 minutes — or refill instantly with coins, or practice lessons to earn more!
        </p>
        <div className="flex flex-col gap-2">
          <button
            className="btn btn-gold btn-block"
            onClick={() => refillHearts()}
            disabled={state.coins < HEART_REFILL_COST}
          >
            <Coins size={18} /> Refill 5 Hearts ({HEART_REFILL_COST} Coins)
          </button>
          <button className="btn btn-secondary btn-block" onClick={() => navigate('/worlds')}>
            <Heart size={18} /> Review Lessons (No Hearts Needed)
          </button>
          <button className="btn btn-ghost btn-block" onClick={() => navigate('/')}>
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
