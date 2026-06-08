import assert from "node:assert/strict";
import { applyStreakBonuses, scorePrediction } from "../src/lib/scoring";

const startsAt = new Date("2026-06-12T20:00:00.000Z");
const early = new Date("2026-06-10T20:00:00.000Z");
const late = new Date("2026-06-12T19:50:00.000Z");

const exact = scorePrediction({
  predicted: { home: 2, away: 1 },
  actual: { home: 2, away: 1 },
  submittedAt: early,
  matchStartsAt: startsAt
});
assert.equal(exact.basePoints, 5);
assert.equal(exact.bonusPoints, 1);
assert.equal(exact.totalPoints, 6);

const winnerAndDiff = scorePrediction({
  predicted: { home: 3, away: 1 },
  actual: { home: 2, away: 0 },
  submittedAt: late,
  matchStartsAt: startsAt
});
assert.equal(winnerAndDiff.basePoints, 5);
assert.equal(winnerAndDiff.bonusPoints, 0);

const miss = scorePrediction({
  predicted: { home: 0, away: 2 },
  actual: { home: 2, away: 0 },
  submittedAt: early,
  matchStartsAt: startsAt
});
assert.equal(miss.basePoints, 0);
assert.equal(miss.bonusPoints, 1);

const streaks = applyStreakBonuses([
  { id: "1", matchStartsAt: new Date("2026-06-01"), winnerCorrect: true, basePoints: 3, bonusPoints: 1 },
  { id: "2", matchStartsAt: new Date("2026-06-02"), winnerCorrect: true, basePoints: 3, bonusPoints: 0 },
  { id: "3", matchStartsAt: new Date("2026-06-03"), winnerCorrect: true, basePoints: 3, bonusPoints: 0 }
]);

assert.equal(streaks[2].streakBonus, 2);
assert.equal(streaks[2].totalPoints, 5);

console.log("Scoring tests passed");
