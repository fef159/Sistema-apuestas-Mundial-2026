import type { Team } from "@prisma/client";

export type MarketProjection = {
  expectedHomeGoals: number;
  expectedAwayGoals: number;
  homeWin: number;
  draw: number;
  awayWin: number;
  over25: number;
  under25: number;
  mostLikelyScore: string;
};

function poisson(k: number, lambda: number) {
  let factorial = 1;
  for (let i = 2; i <= k; i += 1) factorial *= i;
  return (Math.exp(-lambda) * lambda ** k) / factorial;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function projectMatchMarket(homeTeam: Team, awayTeam: Team): MarketProjection {
  const ratingDelta = (homeTeam.rating - awayTeam.rating) / 400;
  const homeStrength = 1 + ratingDelta * 0.22;
  const awayStrength = 1 - ratingDelta * 0.22;

  const expectedHomeGoals = clamp(1.35 * homeTeam.attack * awayTeam.defense * homeStrength, 0.2, 4.5);
  const expectedAwayGoals = clamp(1.12 * awayTeam.attack * homeTeam.defense * awayStrength, 0.2, 4.5);

  let homeWin = 0;
  let draw = 0;
  let awayWin = 0;
  let over25 = 0;
  let bestScore = "0-0";
  let bestProb = 0;

  for (let home = 0; home <= 8; home += 1) {
    for (let away = 0; away <= 8; away += 1) {
      const probability = poisson(home, expectedHomeGoals) * poisson(away, expectedAwayGoals);
      if (home > away) homeWin += probability;
      if (home === away) draw += probability;
      if (away > home) awayWin += probability;
      if (home + away > 2.5) over25 += probability;
      if (probability > bestProb) {
        bestProb = probability;
        bestScore = `${home}-${away}`;
      }
    }
  }

  const total = homeWin + draw + awayWin;

  return {
    expectedHomeGoals,
    expectedAwayGoals,
    homeWin: homeWin / total,
    draw: draw / total,
    awayWin: awayWin / total,
    over25,
    under25: 1 - over25,
    mostLikelyScore: bestScore
  };
}
