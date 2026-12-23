import { getSeasonCategory } from '../utils/filter-games.js'

const categories = {
  christmas: {
    label: 'Christmas / end of year',
    message: 'The festive break is here. Matches will return after the new year.',
  },
  easter: {
    label: 'Easter',
    message: 'The Easter break is here. The next batch of games is coming soon.',
  },
  summer: {
    label: 'Summer',
    message: 'Better luck next season.',
  },
  regular: {
    label: 'Next batch',
    message: 'The next scheduled batch is more than a week away.',
  },
};

function SeasonalArtwork({ category }) {
  if (category === 'christmas') {
    return (
      <svg viewBox="0 0 180 120" role="img" aria-label="Christmas and pool balls">
        <circle cx="28" cy="24" r="3" fill="#fff" /><circle cx="146" cy="18" r="4" fill="#fff" />
        <circle cx="158" cy="48" r="3" fill="#fff" /><circle cx="53" cy="12" r="2" fill="#fff" />
        <path d="M90 18 L118 70 H62 Z" fill="#16803c" />
        <path d="M79 54 L128 54 L113 78 H67 Z" fill="#16803c" />
        <rect x="86" y="78" width="8" height="18" fill="#795548" />
        <circle cx="90" cy="73" r="5" fill="#ffd34e" /><circle cx="76" cy="62" r="4" fill="#ef4444" />
        <circle cx="108" cy="48" r="4" fill="#ef4444" /><circle cx="96" cy="35" r="4" fill="#60a5fa" />
        <circle cx="38" cy="93" r="18" fill="#111827" /><circle cx="38" cy="93" r="6" fill="#fff" />
        <text x="38" y="97" textAnchor="middle" fontSize="8" fill="#111827">8</text>
      </svg>
    );
  }

  if (category === 'easter') {
    return (
      <svg viewBox="0 0 180 120" role="img" aria-label="Easter eggs and pool balls">
        <circle cx="48" cy="92" r="20" fill="#111827" /><circle cx="48" cy="92" r="7" fill="#fff" />
        <text x="48" y="96" textAnchor="middle" fontSize="9" fill="#111827">8</text>
        <ellipse cx="112" cy="82" rx="24" ry="31" fill="#f7cae7" transform="rotate(-8 112 82)" />
        <path d="M94 70 Q112 58 127 70" fill="none" stroke="#ef767a" strokeWidth="7" />
        <ellipse cx="146" cy="92" rx="16" ry="21" fill="#60a5fa" transform="rotate(12 146 92)" />
        <path d="M137 90 Q146 82 155 90" fill="none" stroke="#fff" strokeWidth="4" />
      </svg>
    );
  }

  if (category === 'summer') {
    return (
      <svg viewBox="0 0 180 120" role="img" aria-label="Summer sun and pool table">
        <circle cx="145" cy="32" r="20" fill="#ffd34e" />
        {[0,45,90,135,180,225,270,315].map(angle => (
          <line key={angle} x1="145" y1="32" x2={145 + Math.cos(angle * Math.PI / 180) * 28} y2={32 + Math.sin(angle * Math.PI / 180) * 28} stroke="#ffd34e" strokeWidth="3" />
        ))}
        <path d="M18 82 H138 L150 104 H30 Z" fill="#16803c" />
        <rect x="24" y="98" width="122" height="7" rx="3" fill="#795548" />
        <circle cx="76" cy="91" r="13" fill="#111827" /><circle cx="76" cy="91" r="4" fill="#fff" />
        <text x="76" y="94" textAnchor="middle" fontSize="7" fill="#111827">8</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 120" role="img" aria-label="Pool table and next batch">
      <path d="M20 35 H160 V92 H20 Z" fill="#16803c" stroke="#315b43" strokeWidth="8" />
      <rect x="26" y="41" width="128" height="45" rx="2" fill="#16803c" />
      {[32,90,148].map(x => <circle key={x} cx={x} cy="44" r="5" fill="#111827" />)}
      {[32,90,148].map(x => <circle key={x} cx={x} cy="83" r="5" fill="#111827" />)}
      <circle cx="78" cy="64" r="9" fill="#fff" /><circle cx="78" cy="64" r="3" fill="#111827" />
      <circle cx="104" cy="64" r="9" fill="#111827" /><circle cx="104" cy="64" r="3" fill="#fff" />
    </svg>
  );
}

export default function NextGamesNotice({ game, season }) {
  const category = season || (game ? getSeasonCategory(game.startTime) : 'regular');
  const details = categories[category];
  const formattedDate = game
    ? new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(game.startTime)
    : null;

  return (
    <aside className={`next-games-notice next-games-${category}`} aria-live="polite">
      <div className="next-games-artwork"><SeasonalArtwork category={category} /></div>
      <div className="next-games-copy">
        <p className="next-games-eyebrow">{details.label}</p>
        <h2>{game ? `Next game: ${formattedDate}` : season === 'summer' ? 'No next games' : 'No upcoming games scheduled'}</h2>
        <p>{details.message}</p>
      </div>
      <p className="next-games-question">When is the next batch of games?</p>
    </aside>
  );
}
