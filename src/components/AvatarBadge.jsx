import { AVATARS } from '../data/gamification';

export default function AvatarBadge({ avatarId, size = 48 }) {
  const avatar = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.32),
        display: 'grid',
        placeItems: 'center',
        fontSize: Math.round(size * 0.52),
        background: `radial-gradient(circle at 30% 25%, ${avatar.ring}44, #140c29 75%)`,
        border: `2px solid ${avatar.ring}`,
        boxShadow: `0 0 18px ${avatar.ring}44`,
        flexShrink: 0,
      }}
      title={avatar.label}
    >
      {avatar.emoji}
    </div>
  );
}
