export type Score = {
  home: number;
  away: number;
};

export type PredictionScoreInput = {
  predicted: Score;
  actual: Score;
  submittedAt: Date;
  matchStartsAt: Date;
};

export type PredictionScore = {
  basePoints: number;
  bonusPoints: number;
  streakBonus: number;
  totalPoints: number;
  winnerCorrect: boolean;
  notes: string[];
};

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function outcome(score: Score) {
  if (score.home > score.away) return "HOME";
  if (score.away > score.home) return "AWAY";
  return "DRAW";
}

function goalDifference(score: Score) {
  return score.home - score.away;
}

export function scorePrediction(input: PredictionScoreInput): PredictionScore {
  const notes: string[] = [];
  const exact = input.predicted.home === input.actual.home && input.predicted.away === input.actual.away;
  const winnerCorrect = outcome(input.predicted) === outcome(input.actual);
  const diffCorrect =
    winnerCorrect &&
    outcome(input.actual) !== "DRAW" &&
    Math.abs(goalDifference(input.predicted)) === Math.abs(goalDifference(input.actual));

  let basePoints = 0;
  if (exact) {
    basePoints = 5;
    notes.push("Resultado exacto: +5");
  } else if (winnerCorrect) {
    basePoints += 3;
    notes.push("Ganador o empate correcto: +3");
    if (diffCorrect) {
      basePoints += 2;
      notes.push("Diferencia de goles correcta: +2");
    }
  }

  let bonusPoints = 0;
  if (input.matchStartsAt.getTime() - input.submittedAt.getTime() > DAY_IN_MS) {
    bonusPoints = 1;
    notes.push("Prediccion anticipada: +1");
  }

  if (!notes.length) notes.push("Sin puntos base");

  return {
    basePoints,
    bonusPoints,
    streakBonus: 0,
    totalPoints: basePoints + bonusPoints,
    winnerCorrect,
    notes
  };
}

export type PredictionForStreak = {
  id: string;
  matchStartsAt: Date;
  winnerCorrect: boolean;
  basePoints: number;
  bonusPoints: number;
};

export function applyStreakBonuses(predictions: PredictionForStreak[]) {
  const ordered = [...predictions].sort((a, b) => a.matchStartsAt.getTime() - b.matchStartsAt.getTime());
  let streak = 0;

  return ordered.map((prediction) => {
    if (prediction.winnerCorrect) {
      streak += 1;
    } else {
      streak = 0;
    }

    const streakBonus = prediction.winnerCorrect && streak % 3 === 0 ? 2 : 0;

    return {
      id: prediction.id,
      streakBonus,
      totalPoints: prediction.basePoints + prediction.bonusPoints + streakBonus
    };
  });
}
