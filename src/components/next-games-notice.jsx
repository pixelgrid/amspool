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

export default function NextGamesNotice({ game, season }) {
  const category = season || (game ? getSeasonCategory(game.startTime) : 'regular');
  const details = categories[category];
  const formattedDate = game
    ? new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(game.startTime)
    : null;

  return (
    <aside className={`next-games-notice next-games-${category}`} aria-live="polite">
      <div className="next-games-copy">
        <p className="next-games-eyebrow">{details.label}</p>
        <h2>{game ? `Next game: ${formattedDate}` : season === 'summer' ? 'No next games' : 'No upcoming games scheduled'}</h2>
        <p>{details.message}</p>
      </div>
      <p className="next-games-question">When is the next batch of games?</p>
    </aside>
  );
}
