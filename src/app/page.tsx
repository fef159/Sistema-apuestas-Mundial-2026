import { Shield, Trophy, Users } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { createRoom, finishAllGroupMatches, finishMatch, finishStageMatches, joinRoom, login, logout, register, selectRoom } from "@/app/actions";
import { getDashboardData } from "@/lib/dashboard";
import { getCurrentUser } from "@/lib/auth";
import { TournamentSimulator } from "@/components/TournamentSimulator";
import { TeamIdentity } from "@/components/TeamIdentity";
import { CopyButton } from "@/components/CopyButton";
import { PredictionBoard } from "@/components/PredictionBoard";
import { ProfileGuide } from "@/components/ProfileGuide";

export const dynamic = "force-dynamic";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-sm font-semibold text-ink/80">
      {label}
      {children}
    </label>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md border border-ink/10 bg-white/72 p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-ink/50">{label}</p>
      <p className="mt-2 text-2xl font-black text-ink">{value}</p>
    </div>
  );
}

export default async function Home() {
  const currentUser = await getCurrentUser();
  const { rooms, selectedRoom, matches, predictions, leaderboard, matchProjections, officialTeams, teams } = await getDashboardData(currentUser?.id);
  const currentMembership = selectedRoom?.memberships.find((membership) => membership.userId === currentUser?.id);
  const isAdmin = currentUser?.accountRole === "ADMIN";
  const currentUserPredictions = currentUser ? predictions.filter((prediction) => prediction.userId === currentUser.id).length : 0;
  const finishedMatches = matches.filter((match) => match.isFinished).length;
  const matchesByStage = [...new Set(matches.map((match) => match.stage))]
    .sort()
    .map((stage) => ({ stage, matches: matches.filter((match) => match.stage === stage) }));
  const predictionGroups =
    currentUser && selectedRoom
      ? matchesByStage.map((group) => ({
          stage: group.stage,
          matches: group.matches.flatMap((match) => {
            const projection = matchProjections.get(match.id);
            if (!projection) return [];
            const existing = predictions.find((prediction) => prediction.matchId === match.id && prediction.userId === currentUser.id);
            return [
              {
                id: match.id,
                startsAtLabel: format(match.startsAt, "dd MMM yyyy, HH:mm", { locale: es }),
                isFinished: match.isFinished,
                homeScore: match.homeScore,
                awayScore: match.awayScore,
                homeTeam: {
                  code: match.homeTeam.code,
                  flag: match.homeTeam.flag,
                  name: match.homeTeam.name,
                  rating: match.homeTeam.rating
                },
                awayTeam: {
                  code: match.awayTeam.code,
                  flag: match.awayTeam.flag,
                  name: match.awayTeam.name,
                  rating: match.awayTeam.rating
                },
                projection: {
                  homeWin: projection.homeWin,
                  draw: projection.draw,
                  awayWin: projection.awayWin,
                  over25: projection.over25,
                  mostLikelyScore: projection.mostLikelyScore
                },
                existing: existing
                  ? {
                      predictedHome: existing.predictedHome,
                      predictedAway: existing.predictedAway,
                      totalPoints: existing.totalPoints,
                      scoringNotes: existing.scoringNotes
                    }
                  : null
              }
            ];
          })
        }))
      : [];

  return (
    <main className="mx-auto grid min-h-screen w-full max-w-[1900px] gap-5 px-4 py-5 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="grid content-start gap-4">
        <section className="rounded-md bg-white/90 p-5 shadow-soft backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-md bg-grass text-white">
              <Trophy size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black leading-tight text-ink">Mundial Predictivo</h1>
              <p className="text-sm text-ink/62">Salas, pronosticos y puntaje automatico.</p>
            </div>
          </div>
        </section>

        {currentUser ? (
          <>
            <section className="rounded-md bg-white/90 p-5 shadow-soft backdrop-blur">
              <p className="text-xs font-bold uppercase tracking-wide text-grass">Sesion iniciada</p>
              <h2 className="mt-1 text-lg font-black">{currentUser.name}</h2>
              <p className="text-sm text-ink/62">{currentUser.email}</p>
              <p className="mt-2 inline-flex rounded-md bg-field px-2 py-1 text-xs font-black uppercase text-ink/62">
                {isAdmin ? "Perfil simulador/admin" : "Perfil usuario"}
              </p>
              <form action={logout} className="mt-4">
                <button className="w-full rounded-md border border-ink/15 bg-white px-4 py-3 font-bold text-ink transition hover:bg-ink hover:text-white">
                  Cerrar sesion
                </button>
              </form>
            </section>

            <section className="rounded-md bg-white/90 p-5 shadow-soft backdrop-blur">
              <h2 className="text-lg font-black">Crear sala</h2>
              <form action={createRoom} className="mt-4 grid gap-3">
                <Field label="Nombre de sala">
                  <input name="roomName" placeholder="Promo Cloud 2026" required />
                </Field>
                <Field label="Descripcion">
                  <input name="description" placeholder="Competencia educativa" />
                </Field>
                <button className="inline-flex items-center justify-center gap-2 rounded-md bg-grass px-4 py-3 font-bold text-white transition hover:bg-ink">
                  <Shield size={18} />
                  Crear
                </button>
              </form>
            </section>

            {rooms.length ? (
              <section className="rounded-md bg-white/90 p-5 shadow-soft backdrop-blur">
                <h2 className="text-lg font-black">Mis salas</h2>
                <div className="mt-4 grid gap-2">
                  {rooms.map((room) => (
                    <form key={room.id} action={selectRoom}>
                      <input type="hidden" name="roomId" value={room.id} />
                      <button
                        className={`w-full rounded-md border px-3 py-3 text-left transition ${
                          selectedRoom?.id === room.id ? "border-grass bg-mint text-ink" : "border-ink/10 bg-white hover:bg-field"
                        }`}
                      >
                        <span className="block font-black">{room.name}</span>
                        <span className="text-xs font-bold uppercase text-ink/52">{room.inviteCode}</span>
                      </button>
                    </form>
                  ))}
                </div>
              </section>
            ) : null}
          </>
        ) : (
          <section className="rounded-md bg-white/90 p-5 shadow-soft backdrop-blur">
            <h2 className="text-lg font-black">Crear cuenta</h2>
            <form action={register} className="mt-4 grid gap-3">
              <Field label="Nombre">
                <input name="name" placeholder="Jaime Farfan" required />
              </Field>
              <Field label="Correo">
                <input name="email" type="email" placeholder="jaime@demo.com" required />
              </Field>
              <Field label="Contrasena">
                <input name="password" type="password" minLength={6} placeholder="Minimo 6 caracteres" required />
              </Field>
              <button className="rounded-md bg-grass px-4 py-3 font-bold text-white transition hover:bg-ink">Registrarme</button>
            </form>
          </section>
        )}

        <section className="rounded-md bg-white/90 p-5 shadow-soft backdrop-blur">
          {currentUser ? (
            <>
              <h2 className="text-lg font-black">Unirse por invitacion</h2>
              <form action={joinRoom} className="mt-4 grid gap-3">
                <Field label="Codigo">
                  <input name="inviteCode" placeholder="ABC123" required />
                </Field>
                <button className="inline-flex items-center justify-center gap-2 rounded-md bg-coral px-4 py-3 font-bold text-white transition hover:bg-ink">
                  <Users size={18} />
                  Unirme
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-lg font-black">Iniciar sesion</h2>
              <form action={login} className="mt-4 grid gap-3">
                <Field label="Correo">
                  <input name="email" type="email" placeholder="jaime@demo.com" required />
                </Field>
                <Field label="Contrasena">
                  <input name="password" type="password" required />
                </Field>
                <button className="inline-flex items-center justify-center gap-2 rounded-md bg-coral px-4 py-3 font-bold text-white transition hover:bg-ink">
                  <Users size={18} />
                  Entrar
                </button>
              </form>
            </>
          )}
        </section>
      </aside>

      <div className="grid content-start gap-5">
        <section className="rounded-md bg-white/92 p-5 shadow-soft backdrop-blur">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-grass">Sala activa</p>
              <h2 className="text-3xl font-black text-ink">{selectedRoom?.name ?? "Sin salas creadas"}</h2>
              {selectedRoom ? <p className="text-ink/62">{selectedRoom.description ?? "Comparte el codigo e invita jugadores."}</p> : null}
            </div>
            {selectedRoom ? (
              <div className="rounded-md border border-ink/10 bg-field px-4 py-3">
                <p className="text-xs font-bold uppercase text-ink/50">Codigo</p>
                <p className="inline-flex items-center gap-2 text-2xl font-black text-ink">
                  {selectedRoom.inviteCode}
                </p>
                <div className="mt-2">
                  <CopyButton value={selectedRoom.inviteCode} label="Copiar codigo" />
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Stat label="Salas" value={rooms.length} />
            <Stat label="Participantes" value={selectedRoom?.memberships.length ?? 0} />
            <Stat label="Equipos oficiales" value={officialTeams} />
          </div>
        </section>

        {currentUser ? (
          <ProfileGuide
            role={isAdmin ? "ADMIN" : "USER"}
            hasRoom={Boolean(selectedRoom)}
            isMember={Boolean(currentMembership)}
            predictionsCount={currentUserPredictions}
            finishedMatches={finishedMatches}
          />
        ) : null}

        {currentUser && isAdmin && teams.length >= 16 ? <TournamentSimulator teams={teams} /> : null}

        {selectedRoom && currentUser && currentMembership ? (
          <section className="grid gap-5 xl:grid-cols-[1fr_360px]">
            <div className="grid gap-4">
              <PredictionBoard roomId={selectedRoom.id} groups={predictionGroups} />

              {isAdmin ? (
                <section className="rounded-md bg-white/92 p-5 shadow-soft backdrop-blur">
                  <h2 className="text-xl font-black">Panel administrador de resultados</h2>
                  <p className="text-sm text-ink/62">Solo el perfil administrador registra resultados reales y recalcula puntos.</p>
                  <div className="mt-4 grid gap-2 rounded-md border border-ink/10 bg-white/70 p-3">
                    <form action={finishAllGroupMatches}>
                      <input type="hidden" name="roomId" value={selectedRoom.id} />
                      <button className="w-full rounded-md bg-grass px-4 py-3 font-black text-white hover:bg-ink">
                        Completar resultados de todos los grupos
                      </button>
                    </form>
                    <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
                      {matchesByStage.map((group) => (
                        <form key={group.stage} action={finishStageMatches}>
                          <input type="hidden" name="roomId" value={selectedRoom.id} />
                          <input type="hidden" name="stage" value={group.stage} />
                          <button className="w-full rounded-md bg-white px-3 py-2 text-sm font-black text-ink hover:bg-sun">
                            Completar {group.stage}
                          </button>
                        </form>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3">
                    {matchesByStage.map((group) => (
                      <details key={group.stage} className="rounded-md border border-ink/10 bg-field/80 p-3" open={group.stage === "Grupo A"}>
                        <summary className="cursor-pointer font-black text-ink">
                          {group.stage} | {group.matches.filter((match) => match.isFinished).length}/{group.matches.length} finalizados
                        </summary>
                        <div className="mt-3 grid gap-3 md:grid-cols-2">
                          {group.matches.map((match) => (
                            <form key={match.id} action={finishMatch} className="rounded-md border border-ink/10 bg-white/78 p-4">
                              <input type="hidden" name="roomId" value={selectedRoom.id} />
                              <input type="hidden" name="matchId" value={match.id} />
                              <div className="flex items-center justify-between gap-3">
                                <TeamIdentity code={match.homeTeam.code} flag={match.homeTeam.flag} name={match.homeTeam.name} size="sm" showName={false} />
                                <p className="min-w-0 flex-1 text-center font-black">
                                  {match.homeTeam.name} vs {match.awayTeam.name}
                                </p>
                                <TeamIdentity code={match.awayTeam.code} flag={match.awayTeam.flag} name={match.awayTeam.name} size="sm" showName={false} />
                              </div>
                              <div className="mt-3 grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                                <Field label="Local">
                                  <input name="homeScore" type="number" min="0" defaultValue={match.homeScore ?? 2} required />
                                </Field>
                                <Field label="Visita">
                                  <input name="awayScore" type="number" min="0" defaultValue={match.awayScore ?? 1} required />
                                </Field>
                                <button className="h-[42px] rounded-md bg-sun px-3 font-black text-ink hover:bg-coral hover:text-white">
                                  OK
                                </button>
                              </div>
                            </form>
                          ))}
                        </div>
                      </details>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>

            <section className="rounded-md bg-white/92 p-5 shadow-soft backdrop-blur">
              <h2 className="text-xl font-black">Tabla de posiciones</h2>
              <div className="mt-4 grid gap-3">
                {leaderboard.map((entry, index) => (
                  <article key={entry.user.id} className="grid grid-cols-[42px_1fr_auto] items-center gap-3 rounded-md border border-ink/10 bg-field p-3">
                    <div className="grid size-10 place-items-center rounded-md bg-grass font-black text-white">{index + 1}</div>
                    <div>
                      <p className="font-black">{entry.user.name}</p>
                      <p className="text-xs text-ink/58">
                        {entry.predictions} predicciones | {entry.exact} exactas | {entry.role}
                      </p>
                    </div>
                    <p className="text-2xl font-black">{entry.points}</p>
                  </article>
                ))}
              </div>
            </section>
          </section>
        ) : (
          <section className="rounded-md bg-white/92 p-8 text-center shadow-soft backdrop-blur">
            <h2 className="text-2xl font-black">
              {!currentUser ? "Inicia sesion para jugar" : selectedRoom ? "Unete a esta sala para predecir" : "Crea una sala para empezar"}
            </h2>
            <p className="mt-2 text-ink/62">
              {!currentUser
                ? "Crea una cuenta o entra con tu correo y contrasena. Despues podras crear salas, unirte por codigo y registrar predicciones."
                : selectedRoom
                  ? `Usa el codigo ${selectedRoom.inviteCode} en el formulario de invitacion. Tus predicciones se guardaran con tu cuenta.`
                  : "Cuando exista una sala, apareceran partidos, ranking y formularios de prediccion."}
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
