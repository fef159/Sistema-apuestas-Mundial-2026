"use client";

import { useMemo, useState } from "react";
import { Dices, RotateCcw } from "lucide-react";
import { TeamIdentity } from "@/components/TeamIdentity";

type TeamCard = {
  id: string;
  name: string;
  code: string;
  flag: string;
  confed: string | null;
  group: string | null;
  fifaRank: number | null;
  rating: number;
};

type Score = {
  homeScore: number;
  awayScore: number;
};

type GroupStanding = {
  team: TeamCard;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
};

type Match = {
  id: string;
  label: string;
  home?: TeamCard;
  away?: TeamCard;
  state: Score;
};

const GROUPS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
const INITIAL_SCORES: Record<string, Score> = {};

for (const prefix of ["r32", "r16", "qf", "sf"]) {
  const count = prefix === "r32" ? 16 : prefix === "r16" ? 8 : prefix === "qf" ? 4 : 2;
  for (let index = 1; index <= count; index += 1) INITIAL_SCORES[`${prefix}_${index}`] = { homeScore: 0, awayScore: 0 };
}

INITIAL_SCORES.final = { homeScore: 0, awayScore: 0 };
INITIAL_SCORES.third = { homeScore: 0, awayScore: 0 };

function groupTeams(teams: TeamCard[]) {
  return GROUPS.map((group) => ({
    group,
    teams: teams.filter((team) => team.group === group).sort((a, b) => b.rating - a.rating)
  }));
}

function simulatedScore(home: TeamCard, away: TeamCard, matchId: string): Score {
  const delta = Math.max(-2, Math.min(2, Math.round((home.rating - away.rating) / 170)));
  const seed = Array.from(matchId).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 3;
  let homeScore = Math.max(0, 1 + seed + Math.max(delta, 0));
  let awayScore = Math.max(0, 1 + ((seed + 1) % 2) + Math.max(-delta, 0));

  if (homeScore === awayScore && matchId !== "group") {
    if (home.rating >= away.rating) homeScore += 1;
    else awayScore += 1;
  }

  return { homeScore, awayScore };
}

function emptyStanding(team: TeamCard): GroupStanding {
  return {
    team,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0
  };
}

function simulateGroup(group: TeamCard[]) {
  const table = new Map(group.map((team) => [team.id, emptyStanding(team)]));

  for (let homeIndex = 0; homeIndex < group.length; homeIndex += 1) {
    for (let awayIndex = homeIndex + 1; awayIndex < group.length; awayIndex += 1) {
      const home = group[homeIndex];
      const away = group[awayIndex];
      const score = simulatedScore(home, away, "group");
      const homeStanding = table.get(home.id);
      const awayStanding = table.get(away.id);
      if (!homeStanding || !awayStanding) continue;

      homeStanding.played += 1;
      awayStanding.played += 1;
      homeStanding.goalsFor += score.homeScore;
      homeStanding.goalsAgainst += score.awayScore;
      awayStanding.goalsFor += score.awayScore;
      awayStanding.goalsAgainst += score.homeScore;

      if (score.homeScore > score.awayScore) {
        homeStanding.wins += 1;
        awayStanding.losses += 1;
        homeStanding.points += 3;
      } else if (score.awayScore > score.homeScore) {
        awayStanding.wins += 1;
        homeStanding.losses += 1;
        awayStanding.points += 3;
      } else {
        homeStanding.draws += 1;
        awayStanding.draws += 1;
        homeStanding.points += 1;
        awayStanding.points += 1;
      }
    }
  }

  return Array.from(table.values()).sort((a, b) => {
    const gdA = a.goalsFor - a.goalsAgainst;
    const gdB = b.goalsFor - b.goalsAgainst;
    return b.points - a.points || gdB - gdA || b.goalsFor - a.goalsFor || b.team.rating - a.team.rating;
  });
}

function getQualifiers(standings: Record<string, GroupStanding[]>) {
  const topTwo = GROUPS.flatMap((group) => standings[group]?.slice(0, 2) ?? []);
  const thirdPlaces = GROUPS.map((group) => standings[group]?.[2])
    .filter((standing): standing is GroupStanding => Boolean(standing))
    .sort((a, b) => {
      const gdA = a.goalsFor - a.goalsAgainst;
      const gdB = b.goalsFor - b.goalsAgainst;
      return b.points - a.points || gdB - gdA || b.goalsFor - a.goalsFor || b.team.rating - a.team.rating;
    })
    .slice(0, 8);

  return [...topTwo, ...thirdPlaces]
    .sort((a, b) => {
      const gdA = a.goalsFor - a.goalsAgainst;
      const gdB = b.goalsFor - b.goalsAgainst;
      return b.points - a.points || gdB - gdA || b.goalsFor - a.goalsFor || b.team.rating - a.team.rating;
    })
    .map((standing) => standing.team);
}

function winner(match: Match) {
  if (!match.home || !match.away) return undefined;
  if (match.state.homeScore > match.state.awayScore) return match.home;
  if (match.state.awayScore > match.state.homeScore) return match.away;
  return undefined;
}

function loser(match: Match) {
  const matchWinner = winner(match);
  if (!matchWinner || !match.home || !match.away) return undefined;
  return matchWinner.id === match.home.id ? match.away : match.home;
}

function match(id: string, label: string, scores: Record<string, Score>, home?: TeamCard, away?: TeamCard): Match {
  return { id, label, home, away, state: scores[id] ?? { homeScore: 0, awayScore: 0 } };
}

function buildKnockout(qualifiers: TeamCard[], scores: Record<string, Score>) {
  const r32 = Array.from({ length: 16 }, (_, index) =>
    match(`r32_${index + 1}`, `Ronda 32 ${index + 1}`, scores, qualifiers[index], qualifiers[31 - index])
  );
  const r16 = Array.from({ length: 8 }, (_, index) =>
    match(`r16_${index + 1}`, `Octavos ${index + 1}`, scores, winner(r32[index * 2]), winner(r32[index * 2 + 1]))
  );
  const qf = Array.from({ length: 4 }, (_, index) =>
    match(`qf_${index + 1}`, `Cuartos ${index + 1}`, scores, winner(r16[index * 2]), winner(r16[index * 2 + 1]))
  );
  const sf = Array.from({ length: 2 }, (_, index) =>
    match(`sf_${index + 1}`, `Semifinal ${index + 1}`, scores, winner(qf[index * 2]), winner(qf[index * 2 + 1]))
  );
  const final = match("final", "Final", scores, winner(sf[0]), winner(sf[1]));
  const third = match("third", "Tercer puesto", scores, loser(sf[0]), loser(sf[1]));

  return [
    { title: "Ronda 32", matches: r32 },
    { title: "Octavos", matches: r16 },
    { title: "Cuartos", matches: qf },
    { title: "Semifinal", matches: sf },
    { title: "Final", matches: [final, third] }
  ];
}

function GroupCard({ group, standings }: { group: string; standings?: GroupStanding[] }) {
  return (
    <article className="rounded-md border border-white/70 bg-white/82 p-3 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-black text-ink">Grupo {group}</h3>
        <span className="rounded bg-grass px-2 py-1 text-xs font-black text-white">4 selecciones</span>
      </div>
      <div className="grid gap-2">
        {standings?.map((standing, index) => (
          <div key={standing.team.id} className="grid grid-cols-[1fr_auto] items-center gap-2 rounded-md bg-field p-2">
            <TeamIdentity
              code={standing.team.code}
              flag={standing.team.flag}
              name={standing.team.name}
              size="sm"
              subtitle={`${standing.team.code} | ${standing.team.confed ?? "FIFA"} | R ${standing.team.rating}`}
            />
            <div className="text-right">
              <p className="text-sm font-black">{standing.points} pts</p>
              <p className="text-xs text-ink/52">
                {index + 1}. DG {standing.goalsFor - standing.goalsAgainst}
              </p>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

function ScoreInputs({ item, onScore }: { item: Match; onScore: (matchId: string, side: keyof Score, value: number) => void }) {
  const ready = Boolean(item.home && item.away);

  return (
    <div className="grid grid-cols-2 gap-2">
      <input
        disabled={!ready}
        min={0}
        type="number"
        value={item.state.homeScore}
        onChange={(event) => onScore(item.id, "homeScore", Number(event.target.value))}
        className="text-center font-black disabled:opacity-40"
      />
      <input
        disabled={!ready}
        min={0}
        type="number"
        value={item.state.awayScore}
        onChange={(event) => onScore(item.id, "awayScore", Number(event.target.value))}
        className="text-center font-black disabled:opacity-40"
      />
    </div>
  );
}

function MatchCard({ item, onScore }: { item: Match; onScore: (matchId: string, side: keyof Score, value: number) => void }) {
  const matchWinner = winner(item);

  return (
    <article className="rounded-md border border-white/60 bg-white/78 p-3 shadow-sm backdrop-blur">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-black uppercase tracking-wide text-ink/52">{item.label}</p>
        <p className="rounded bg-mint px-2 py-1 text-xs font-black text-grass">{matchWinner ? `Avanza ${matchWinner.code}` : "Pendiente"}</p>
      </div>
      <div className="grid gap-2">
        <div className="rounded-md border border-white/70 bg-field/90 p-2">
          {item.home ? (
            <TeamIdentity code={item.home.code} flag={item.home.flag} name={item.home.name} size="sm" subtitle={`${item.home.code} | R ${item.home.rating}`} />
          ) : (
            <p className="py-2 text-sm font-bold text-ink/44">Esperando clasificado</p>
          )}
        </div>
        <div className="rounded-md border border-white/70 bg-field/90 p-2">
          {item.away ? (
            <TeamIdentity code={item.away.code} flag={item.away.flag} name={item.away.name} size="sm" subtitle={`${item.away.code} | R ${item.away.rating}`} />
          ) : (
            <p className="py-2 text-sm font-bold text-ink/44">Esperando clasificado</p>
          )}
        </div>
        <ScoreInputs item={item} onScore={onScore} />
      </div>
    </article>
  );
}

export function TournamentSimulator({ teams }: { teams: TeamCard[] }) {
  const officialGroups = useMemo(() => groupTeams(teams), [teams]);
  const [groupSimulated, setGroupSimulated] = useState(false);
  const [scores, setScores] = useState<Record<string, Score>>(INITIAL_SCORES);

  const standings = useMemo(() => {
    const result: Record<string, GroupStanding[]> = {};
    for (const item of officialGroups) {
      result[item.group] = groupSimulated ? simulateGroup(item.teams) : item.teams.map(emptyStanding);
    }
    return result;
  }, [groupSimulated, officialGroups]);

  const qualifiers = groupSimulated ? getQualifiers(standings) : [];
  const knockout = buildKnockout(qualifiers, scores);
  const champion = winner(knockout[4].matches[0]);

  function reset() {
    setGroupSimulated(false);
    setScores(INITIAL_SCORES);
  }

  function updateScore(matchId: string, side: keyof Score, value: number) {
    setScores((current) => ({
      ...current,
      [matchId]: {
        ...current[matchId],
        [side]: Number.isNaN(value) ? 0 : Math.max(0, value)
      }
    }));
  }

  function simulateMatches(matches: Match[]) {
    setScores((current) => {
      const next = { ...current };
      for (const item of matches) {
        if (item.home && item.away) next[item.id] = simulatedScore(item.home, item.away, item.id);
      }
      return next;
    });
  }

  function simulateAll() {
    setGroupSimulated(true);
    setScores((current) => {
      const next = { ...current };
      const simulatedStandings: Record<string, GroupStanding[]> = {};
      for (const item of officialGroups) simulatedStandings[item.group] = simulateGroup(item.teams);
      let simulatedQualifiers = getQualifiers(simulatedStandings);
      let rounds = buildKnockout(simulatedQualifiers, next);

      for (const round of rounds) {
        for (const item of round.matches) {
          if (item.home && item.away) next[item.id] = simulatedScore(item.home, item.away, item.id);
        }
        rounds = buildKnockout(simulatedQualifiers, next);
      }
      return next;
    });
  }

  return (
    <section className="rounded-md bg-white/92 p-5 shadow-soft backdrop-blur">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-coral">Perfil administrador</p>
          <h2 className="text-2xl font-black text-ink">Simulador Mundial 48 equipos</h2>
          <p className="text-sm text-ink/62">
            Grupos oficiales A-L, 32 clasificados y fase final completa. Sin arrastrar equipos.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {champion ? (
            <div className="rounded-md bg-mint px-4 py-3">
              <p className="text-xs font-bold uppercase text-ink/52">Campeon simulado</p>
              <p className="text-lg font-black text-ink">{champion.name}</p>
            </div>
          ) : null}
          <button type="button" onClick={() => setGroupSimulated(true)} className="inline-flex h-11 items-center gap-2 rounded-md bg-grass px-3 font-black text-white hover:bg-ink">
            <Dices size={18} />
            Simular grupos
          </button>
          <button type="button" onClick={simulateAll} className="inline-flex h-11 items-center gap-2 rounded-md bg-sun px-3 font-black text-ink hover:bg-coral hover:text-white">
            <Dices size={18} />
            Simular todo
          </button>
          <button type="button" onClick={reset} className="inline-flex h-11 items-center justify-center rounded-md border border-ink/15 bg-white px-3 text-ink hover:bg-ink hover:text-white">
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      <div className="mt-5 overflow-auto rounded-md border border-white/65 bg-grass p-4 shadow-inner max-h-[calc(100vh-210px)]">
        <div className="pointer-events-none absolute inset-0 opacity-20" />
        <div className="grid min-w-[2200px] grid-cols-[420px_repeat(5,300px)] gap-4">
          <section>
            <h3 className="sticky top-0 z-10 mb-3 rounded-md bg-ink px-3 py-2 text-center text-sm font-black uppercase tracking-wide text-white">
              Grupos oficiales
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {officialGroups.map((item) => (
                <GroupCard key={item.group} group={item.group} standings={standings[item.group]} />
              ))}
            </div>
          </section>

          {knockout.map((round) => (
            <section key={round.title}>
              <div className="sticky top-0 z-10 mb-3 grid gap-2">
                <h3 className="rounded-md bg-ink px-3 py-2 text-center text-sm font-black uppercase tracking-wide text-white">
                  {round.title}
                </h3>
                <button
                  type="button"
                  onClick={() => simulateMatches(round.matches)}
                  disabled={!groupSimulated}
                  className="rounded-md bg-white/90 px-3 py-2 text-sm font-black text-ink hover:bg-sun disabled:opacity-45"
                >
                  Resultado {round.title}
                </button>
              </div>
              <div className="grid gap-3">
                {round.matches.map((item) => (
                  <MatchCard key={item.id} item={item} onScore={updateScore} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
