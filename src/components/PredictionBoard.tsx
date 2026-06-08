"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { PredictionMatchCard } from "@/components/PredictionMatchCard";

type BoardMatch = {
  id: string;
  startsAtLabel: string;
  isFinished: boolean;
  homeScore: number | null;
  awayScore: number | null;
  homeTeam: { code: string; flag: string; name: string; rating: number };
  awayTeam: { code: string; flag: string; name: string; rating: number };
  projection: {
    homeWin: number;
    draw: number;
    awayWin: number;
    over25: number;
    mostLikelyScore: string;
  };
  existing: {
    predictedHome: number;
    predictedAway: number;
    totalPoints: number;
    scoringNotes: string;
  } | null;
};

type MatchGroup = {
  stage: string;
  matches: BoardMatch[];
};

type FilterMode = "all" | "pending" | "saved" | "finished";

export function PredictionBoard({ roomId, groups }: { roomId: string; groups: MatchGroup[] }) {
  const [activeStage, setActiveStage] = useState("Todos");
  const [mode, setMode] = useState<FilterMode>("all");
  const [query, setQuery] = useState("");

  const allMatches = groups.flatMap((group) => group.matches);
  const saved = allMatches.filter((match) => match.existing).length;
  const finished = allMatches.filter((match) => match.isFinished).length;
  const progress = allMatches.length ? Math.round((saved / allMatches.length) * 100) : 0;

  const filteredGroups = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return groups
      .filter((group) => activeStage === "Todos" || group.stage === activeStage)
      .map((group) => ({
        ...group,
        matches: group.matches.filter((match) => {
          const matchesMode =
            mode === "all" ||
            (mode === "pending" && !match.existing) ||
            (mode === "saved" && Boolean(match.existing)) ||
            (mode === "finished" && match.isFinished);
          const matchesQuery =
            !normalizedQuery ||
            match.homeTeam.name.toLowerCase().includes(normalizedQuery) ||
            match.awayTeam.name.toLowerCase().includes(normalizedQuery) ||
            match.homeTeam.code.toLowerCase().includes(normalizedQuery) ||
            match.awayTeam.code.toLowerCase().includes(normalizedQuery);

          return matchesMode && matchesQuery;
        })
      }))
      .filter((group) => group.matches.length > 0);
  }, [activeStage, groups, mode, query]);

  return (
    <section className="rounded-md bg-white/92 p-5 shadow-soft backdrop-blur">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-black">Predicciones</h2>
          <p className="text-sm text-ink/62">Elige mercados o escribe marcadores. Todo queda guardado en la sala activa.</p>
        </div>
        <div className="rounded-md border border-ink/10 bg-field p-3">
          <p className="text-xs font-black uppercase tracking-wide text-ink/48">Progreso</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-grass" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-2 text-sm font-bold text-ink">
            {saved}/{allMatches.length} guardadas | {finished} finalizadas
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        <label className="flex items-center gap-2 rounded-md border border-ink/10 bg-white px-3 py-2">
          <Search size={18} className="text-ink/45" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar seleccion o codigo"
            className="border-0 bg-transparent p-0 shadow-none focus:border-0 focus:shadow-none"
          />
        </label>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {["Todos", ...groups.map((group) => group.stage)].map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setActiveStage(stage)}
              className={`shrink-0 rounded-md px-3 py-2 text-sm font-black transition ${
                activeStage === stage ? "bg-ink text-white" : "bg-field text-ink hover:bg-mint"
              }`}
            >
              {stage}
            </button>
          ))}
        </div>

        <div className="grid gap-2 sm:grid-cols-4">
          {[
            ["all", "Todos"],
            ["pending", "Pendientes"],
            ["saved", "Guardadas"],
            ["finished", "Finalizadas"]
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setMode(value as FilterMode)}
              className={`rounded-md px-3 py-2 text-sm font-black transition ${
                mode === value ? "bg-grass text-white" : "bg-white text-ink hover:bg-mint"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        {filteredGroups.length ? (
          filteredGroups.map((group) => (
            <section key={group.stage} className="rounded-md border border-ink/10 bg-white/55 p-3">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-lg font-black text-ink">{group.stage}</h3>
                <span className="rounded-md bg-grass px-2 py-1 text-xs font-black text-white">{group.matches.length} partidos</span>
              </div>
              <div className="grid gap-3">
                {group.matches.map((match) => (
                  <PredictionMatchCard key={match.id} roomId={roomId} match={match} projection={match.projection} existing={match.existing} />
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="rounded-md border border-ink/10 bg-field p-8 text-center">
            <h3 className="text-xl font-black">No hay partidos con esos filtros</h3>
            <p className="mt-2 text-sm text-ink/62">Cambia de grupo, estado o busqueda para volver a ver mercados.</p>
          </div>
        )}
      </div>
    </section>
  );
}
