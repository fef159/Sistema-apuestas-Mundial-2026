"use client";

import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { savePrediction } from "@/app/actions";
import { TeamIdentity } from "@/components/TeamIdentity";

type Team = {
  code: string;
  flag: string;
  name: string;
  rating: number;
};

type Projection = {
  homeWin: number;
  draw: number;
  awayWin: number;
  over25: number;
  mostLikelyScore: string;
};

type ExistingPrediction = {
  predictedHome: number;
  predictedAway: number;
  totalPoints: number;
  scoringNotes: string;
} | null;

function outcome(home: number, away: number) {
  if (home > away) return "HOME";
  if (away > home) return "AWAY";
  return "DRAW";
}

function resultFeedback({
  existing,
  homeScore,
  awayScore
}: {
  existing: NonNullable<ExistingPrediction>;
  homeScore: number;
  awayScore: number;
}) {
  const exact = existing.predictedHome === homeScore && existing.predictedAway === awayScore;
  const winnerCorrect = outcome(existing.predictedHome, existing.predictedAway) === outcome(homeScore, awayScore);
  const predictedDiff = existing.predictedHome - existing.predictedAway;
  const realDiff = homeScore - awayScore;
  const diffCorrect = winnerCorrect && Math.abs(predictedDiff) === Math.abs(realDiff) && outcome(homeScore, awayScore) !== "DRAW";
  const goalDistance = Math.abs(existing.predictedHome - homeScore) + Math.abs(existing.predictedAway - awayScore);

  if (exact) {
    return {
      tone: "bg-mint text-grass border-grass/20",
      title: "Acertaste el marcador exacto",
      detail: "Maxima precision: resultado exacto, ganador y diferencia."
    };
  }

  if (diffCorrect) {
    return {
      tone: "bg-sun/25 text-ink border-sun/40",
      title: "Muy cerca: diferencia correcta",
      detail: "No fue el marcador exacto, pero acertaste ganador y margen de goles."
    };
  }

  if (winnerCorrect) {
    return {
      tone: "bg-mint/70 text-ink border-grass/20",
      title: "Acertaste el ganador",
      detail: goalDistance <= 2 ? "Ademas estuviste cerca del marcador." : "El resultado fue correcto, aunque el marcador estuvo lejos."
    };
  }

  if (goalDistance <= 2) {
    return {
      tone: "bg-white text-ink border-ink/10",
      title: "Fallaste, pero estuviste cerca",
      detail: "El marcador estuvo a pocos goles, pero no coincidio el ganador/empate."
    };
  }

  return {
    tone: "bg-coral/12 text-ink border-coral/25",
    title: "Fallaste la prediccion",
    detail: "No coincidieron marcador, ganador ni diferencia."
  };
}

function pct(value: number) {
  return `${Math.round(value * 100)}%`;
}

function parseScore(score: string) {
  const [home, away] = score.split("-").map((value) => Number(value));
  if (Number.isFinite(home) && Number.isFinite(away)) return { home, away };
  return { home: 1, away: 0 };
}

export function PredictionMatchCard({
  roomId,
  match,
  projection,
  existing
}: {
  roomId: string;
  match: {
    id: string;
    startsAtLabel: string;
    isFinished: boolean;
    homeScore: number | null;
    awayScore: number | null;
    homeTeam: Team;
    awayTeam: Team;
  };
  projection: Projection;
  existing: ExistingPrediction;
}) {
  const initial = useMemo(() => {
    if (existing) return { home: existing.predictedHome, away: existing.predictedAway };
    return parseScore(projection.mostLikelyScore);
  }, [existing, projection.mostLikelyScore]);
  const [home, setHome] = useState(initial.home);
  const [away, setAway] = useState(initial.away);
  const locked = match.isFinished;
  const feedbackContext =
    locked && existing && match.homeScore !== null && match.awayScore !== null
      ? {
          existing,
          homeScore: match.homeScore,
          awayScore: match.awayScore,
          feedback: resultFeedback({ existing, homeScore: match.homeScore, awayScore: match.awayScore })
        }
      : null;

  const markets = [
    {
      label: "Local",
      value: pct(projection.homeWin),
      apply: () => {
        if (locked) return;
        setHome(2);
        setAway(1);
      }
    },
    {
      label: "Empate",
      value: pct(projection.draw),
      apply: () => {
        if (locked) return;
        setHome(1);
        setAway(1);
      }
    },
    {
      label: "Visita",
      value: pct(projection.awayWin),
      apply: () => {
        if (locked) return;
        setHome(1);
        setAway(2);
      }
    },
    {
      label: "+2.5 goles",
      value: pct(projection.over25),
      apply: () => {
        if (locked) return;
        setHome(2);
        setAway(2);
      }
    },
    {
      label: "Marcador",
      value: projection.mostLikelyScore,
      apply: () => {
        if (locked) return;
        const parsed = parseScore(projection.mostLikelyScore);
        setHome(parsed.home);
        setAway(parsed.away);
      }
    }
  ];

  return (
    <article className={`rounded-md border border-ink/10 p-4 ${locked ? "bg-white/55 opacity-75" : "bg-field/80"}`}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <TeamIdentity code={match.homeTeam.code} flag={match.homeTeam.flag} name={match.homeTeam.name} size="sm" subtitle={`Rating ${match.homeTeam.rating}`} />
            <span className="rounded-md bg-ink px-2 py-1 text-xs font-black text-white">VS</span>
            <TeamIdentity code={match.awayTeam.code} flag={match.awayTeam.flag} name={match.awayTeam.name} size="sm" subtitle={`Rating ${match.awayTeam.rating}`} />
          </div>
          <p className="mt-2 text-sm text-ink/62">
            {match.startsAtLabel}
            {match.isFinished ? ` | Final: ${match.homeScore}-${match.awayScore}` : ""}
          </p>
        </div>
        <form action={savePrediction} className="grid grid-cols-[70px_70px_auto] items-end gap-2">
          <input type="hidden" name="roomId" value={roomId} />
          <input type="hidden" name="matchId" value={match.id} />
          <label className="grid gap-1 text-sm font-semibold text-ink/80">
            {match.homeTeam.name.slice(0, 3)}
            <input name="predictedHome" type="number" min="0" value={home} onChange={(event) => setHome(Number(event.target.value))} disabled={locked} required />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-ink/80">
            {match.awayTeam.name.slice(0, 3)}
            <input name="predictedAway" type="number" min="0" value={away} onChange={(event) => setAway(Number(event.target.value))} disabled={locked} required />
          </label>
          <button disabled={locked} className="inline-flex h-[42px] items-center justify-center rounded-md bg-ink px-3 font-bold text-white hover:bg-grass disabled:cursor-not-allowed disabled:bg-ink/30">
            <Check size={18} />
          </button>
        </form>
      </div>

      {locked ? (
        <p className="mt-3 rounded-md bg-ink px-3 py-2 text-sm font-black text-white">
          Partido finalizado: prediccion bloqueada.
        </p>
      ) : null}

      {feedbackContext ? (
        <div className={`mt-3 rounded-md border px-3 py-3 ${feedbackContext.feedback.tone}`}>
          <p className="font-black">{feedbackContext.feedback.title}</p>
          <p className="mt-1 text-sm opacity-80">
            Real: {feedbackContext.homeScore}-{feedbackContext.awayScore} | Tu pronostico: {feedbackContext.existing.predictedHome}-
            {feedbackContext.existing.predictedAway}. {feedbackContext.feedback.detail}
          </p>
        </div>
      ) : locked && !existing ? (
        <div className="mt-3 rounded-md border border-ink/10 bg-white px-3 py-3 text-ink">
          <p className="font-black">No registraste prediccion</p>
          <p className="mt-1 text-sm text-ink/62">El partido ya termino y la apuesta quedo cerrada.</p>
        </div>
      ) : null}

      {existing ? (
        <p className="mt-3 text-sm font-semibold text-grass">
          Pronostico: {existing.predictedHome}-{existing.predictedAway} | Puntos: {existing.totalPoints}{" "}
          {existing.scoringNotes ? `| ${existing.scoringNotes}` : ""}
        </p>
      ) : null}

      <div className="mt-3 grid gap-2 rounded-md bg-white/72 p-3 text-sm md:grid-cols-5">
        {markets.map((market) => (
          <button
            key={market.label}
            type="button"
            onClick={market.apply}
            disabled={locked}
            className="rounded-md border border-ink/10 bg-field px-3 py-2 text-center transition hover:-translate-y-0.5 hover:border-grass hover:bg-mint disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
          >
            <p className="text-xs font-black uppercase tracking-wide text-ink/48">{market.label}</p>
            <p className="mt-1 text-lg font-black text-ink">{market.value}</p>
          </button>
        ))}
      </div>
    </article>
  );
}
