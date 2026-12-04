import type { MatchAward, PodiumEntry, StandingEntry } from '@kot/shared';
import type { MutableInternalPlayer } from './throwResolver';

export function buildStandings(players: readonly MutableInternalPlayer[]): StandingEntry[] {
  return [...players]
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      if (a.reachedTargetAtMs !== null && b.reachedTargetAtMs !== null) {
        return a.reachedTargetAtMs - b.reachedTargetAtMs;
      }
      if (b.throwsLanded !== a.throwsLanded) {
        return b.throwsLanded - a.throwsLanded;
      }
      return a.joinedOrder - b.joinedOrder;
    })
    .map((p) => ({
      playerId: p.id,
      playerName: p.name,
      isBot: p.isBot,
      score: p.score,
      throwsLanded: p.throwsLanded,
      rareHits: p.rareHits,
      caughtCount: p.caughtCount,
    }));
}

export function computePodium(standings: readonly StandingEntry[]): PodiumEntry[] {
  return standings.slice(0, 3).map((entry, idx) => ({
    rank: (idx + 1) as 1 | 2 | 3,
    playerId: entry.playerId,
    playerName: entry.playerName,
    isBot: entry.isBot,
    score: entry.score,
    throwsLanded: entry.throwsLanded,
  }));
}

export function computeAwards(
  standings: readonly StandingEntry[],
  rareItemsEnabled: boolean,
): MatchAward[] {
  const awards: MatchAward[] = [];
  const top = standings[0];
  if (top) {
    awards.push({
      key: 'award.topBackbencher',
      playerId: top.playerId,
      playerName: top.playerName,
      value: top.score,
    });
  }

  const mostScolded = [...standings]
    .filter((p) => p.caughtCount >= 1)
    .sort((a, b) => b.caughtCount - a.caughtCount)[0];

  if (mostScolded) {
    awards.push({
      key: 'award.mostScolded',
      playerId: mostScolded.playerId,
      playerName: mostScolded.playerName,
      value: mostScolded.caughtCount,
    });
  }

  if (rareItemsEnabled) {
    const heavy = [...standings]
      .filter((p) => p.rareHits >= 1)
      .sort((a, b) => b.rareHits - a.rareHits)[0];
    if (heavy) {
      awards.push({
        key: 'award.heavyArtillery',
        playerId: heavy.playerId,
        playerName: heavy.playerName,
        value: heavy.rareHits,
      });
      return awards;
    }
  }

  const sharpshooter = [...standings]
    .filter((p) => p.throwsLanded >= 1 && p.caughtCount === 0)
    .sort((a, b) => b.throwsLanded - a.throwsLanded)[0];

  if (sharpshooter) {
    awards.push({
      key: 'award.sharpshooter',
      playerId: sharpshooter.playerId,
      playerName: sharpshooter.playerName,
      value: sharpshooter.throwsLanded,
    });
  }

  return awards;
}
