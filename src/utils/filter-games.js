import eredivisie from '../../league_data/generated/83574874_generated.js'

import eerste_divisie from '../../league_data/generated/83574886_generated.js'
import tweede_divisie from '../../league_data/generated/83574889_generated.js'
import derde_divisie from '../../league_data/generated/83574898_generated.js'

import eerste_klasse from '../../league_data/generated/83574424_generated.js'
import tweede_klasse from '../../league_data/generated/83574427_generated.js'
import derde_klasse from '../../league_data/generated/83574403_generated.js'

const trackedLeagues = [
  { id: 83574874, name: 'Pool Eredivisie 2026/2027', matches: eredivisie },
  { id: 83574886, name: 'Eerste Divisie', matches: eerste_divisie },
  { id: 83574889, name: 'Tweede Divisie', matches: tweede_divisie },
  { id: 83574898, name: 'Derde Divisie', matches: derde_divisie },
  { id: 83574424, name: 'Eerste Klasse', matches: eerste_klasse },
  { id: 83574427, name: 'Tweede Klasse', matches: tweede_klasse },
  { id: 83574403, name: 'Derde Klasse', matches: derde_klasse },
];

export function getTrackedLeagueOptions() {
  return trackedLeagues.map(({ id, name }) => ({ id, name }));
}

export function getLeagueFixtures(tournamentId) {
  return trackedLeagues.find(({ id }) => String(id) === String(tournamentId))?.matches || [];
}

export function getGroupedTeamOptions() {
  const venueNames = new Set();

  for (const { matches } of trackedLeagues) {
    for (const match of matches) {
      const venueName = match.venueData?.venueName?.trim();
      if (venueName) {
        venueNames.add(venueName);
      }
    }
  }

  return trackedLeagues
    .map(({ id, name, matches }) => {
      const names = new Set();

      for (const match of matches) {
        const addTeam = (teamName) => {
          const cleanedName = typeof teamName === 'string' ? teamName.trim() : '';

          if (!cleanedName || venueNames.has(cleanedName)) {
            return;
          }

          names.add(cleanedName);
        };

        addTeam(match.playerA);
        addTeam(match.playerB);
      }

      const teams = Array.from(names).sort((a, b) => a.localeCompare(b));
      return { id, leagueName: name, teams };
    })
    .filter(({ teams }) => teams.length > 0);
}

export function getTeamOptions() {
  return ['All teams', ...getGroupedTeamOptions().flatMap(({ teams }) => teams)];
}

export function getNextPlayingDates(startDate = new Date(), selectedTeam = 'All teams', enabledLeagueIds) {
  const startDateKey = startDate instanceof Date && !Number.isNaN(startDate.getTime())
    ? startDate.toISOString().split('T')[0]
    : null;
  if (!startDateKey) return [];

  const yesterday = new Date(startDate);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayKey = yesterday.toISOString().split('T')[0];
  const enabledIds = enabledLeagueIds?.length
    ? enabledLeagueIds
    : getTrackedLeagueOptions().map(({ id }) => id);
  const futurePlayingDates = new Set();
  let playedYesterday = false;

  for (const { id, matches } of trackedLeagues) {
    if (!enabledIds.includes(id)) continue;

    for (const match of matches) {
      if (selectedTeam !== 'All teams' &&
          match.playerA !== selectedTeam &&
          match.playerB !== selectedTeam) {
        continue;
      }

      const startTime = match.startTime ? new Date(match.startTime) : null;
      if (!startTime || Number.isNaN(startTime.getTime())) continue;

      const date = startTime.toISOString().split('T')[0];
      if (date === yesterdayKey) playedYesterday = true;
      else if (date >= startDateKey) futurePlayingDates.add(date);
    }
  }

  return [
    ...(playedYesterday ? [yesterdayKey] : []),
    ...[...futurePlayingDates].sort().slice(0, 7),
  ];
}

export function getSeasonCategory(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return 'regular';
  }

  const month = date.getMonth();
  const day = date.getDate();

  if (month === 11 || (month === 0 && day <= 7)) {
    return 'christmas';
  }

  if (month >= 5 && month <= 7) {
    return 'summer';
  }

  const easterSunday = getEasterSunday(date.getFullYear());
  const easterStart = new Date(easterSunday);
  easterStart.setDate(easterStart.getDate() - 14);
  const easterEnd = new Date(easterSunday);
  easterEnd.setDate(easterEnd.getDate() + 7);

  if (date >= easterStart && date <= easterEnd) {
    return 'easter';
  }

  return 'regular';
}

function getEasterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

export function getNextAvailableGame(selectedTeam = 'All teams', enabledLeagueIds) {
  const today = new Date();
  const enabledIds = enabledLeagueIds?.length
    ? enabledLeagueIds
    : getTrackedLeagueOptions().map(({ id }) => id);
  let nextGame = null;

  for (const { id, matches } of trackedLeagues) {
    if (!enabledIds.includes(id)) continue;

    for (const match of matches) {
      if (selectedTeam !== 'All teams' &&
          match.playerA !== selectedTeam &&
          match.playerB !== selectedTeam) {
        continue;
      }

      const startTime = match.startTime ? new Date(match.startTime) : null;
      if (!startTime || Number.isNaN(startTime.getTime()) || startTime <= today) continue;
      if (!nextGame || startTime < nextGame.startTime) {
        nextGame = { ...match, startTime };
      }
    }
  }

  return nextGame;
}

export function applySettingsFilters(matches = [], settings = {}) {
  const selectedTeam = settings.selectedTeam || 'All teams';
  const enabledLeagueIds = settings.enabledLeagueIds?.length
    ? settings.enabledLeagueIds
    : getTrackedLeagueOptions().map(({ id }) => id);

  return matches
    .map(([date, leagueGroups]) => {
      const filteredGroups = leagueGroups
        .map((leagueMatches) => leagueMatches.filter((match) => {
          const leagueId = match.tournamentId;

          if (!leagueId || !enabledLeagueIds.includes(leagueId)) {
            return false;
          }

          if (selectedTeam === 'All teams') {
            return true;
          }

          return match.playerA === selectedTeam || match.playerB === selectedTeam;
        }))
        .filter((leagueMatches) => leagueMatches.length > 0);

      return [date, filteredGroups];
    })
    .filter(([, leagueGroups]) => leagueGroups.length > 0);
}

export function find_games_for_date(date){
  const todayDt = new Date();
  const targetDate = new Date(date).toISOString().split('T')[0]
  const today = todayDt.toISOString().split('T')[0]
  const results = [];
  for(let league of trackedLeagues){
    let league_games = [];
    for(let match of league.matches){
      const startTimeDt = new Date(match.startTime);
      const startTime = startTimeDt.toISOString().split('T')[0]
      if(startTimeDt <= todayDt)
        match.shouldFetch = true;
      if (startTime === targetDate) {
        match.forceLive = targetDate === today;
        league_games.push(match);
      }
    }
    if(league_games.length > 0)
      results.push(league_games)
  }
  return [targetDate, results]
}

