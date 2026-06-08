import { Activity, ClipboardCheck, Shield, Trophy, Users } from "lucide-react";

export function ProfileGuide({
  role,
  hasRoom,
  isMember,
  predictionsCount,
  finishedMatches
}: {
  role: "ADMIN" | "USER";
  hasRoom: boolean;
  isMember: boolean;
  predictionsCount: number;
  finishedMatches: number;
}) {
  const admin = role === "ADMIN";
  const steps = admin
    ? [
        { icon: Shield, title: "Crea una sala", detail: hasRoom ? "Sala lista para compartir." : "Genera el codigo de invitacion." },
        { icon: Users, title: "Invita participantes", detail: isMember ? "Ya estas dentro de la sala activa." : "Unete o selecciona tu sala." },
        { icon: Activity, title: "Publica resultados", detail: `${finishedMatches} partidos liquidados.` },
        { icon: Trophy, title: "Revisa ranking", detail: "Los puntos se recalculan automaticamente." }
      ]
    : [
        { icon: Users, title: "Unete a una sala", detail: isMember ? "Ya puedes predecir." : "Pide el codigo al administrador." },
        { icon: ClipboardCheck, title: "Elige mercados", detail: "Local, empate, visita o marcador sugerido." },
        { icon: Activity, title: "Guarda marcadores", detail: `${predictionsCount} predicciones registradas.` },
        { icon: Trophy, title: "Compite en ranking", detail: "Exactos, ganador, diferencia y rachas suman puntos." }
      ];

  return (
    <section className="rounded-md bg-ink p-5 text-white shadow-soft">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-sun">{admin ? "Centro de control" : "Zona de predicciones"}</p>
          <h2 className="text-2xl font-black">{admin ? "Administra el Mundial y liquida resultados" : "Predice partidos y escala en la tabla"}</h2>
        </div>
        <p className="max-w-xl text-sm text-white/72">
          {admin
            ? "Tu perfil prepara la sala, simula el torneo y registra resultados reales para calcular puntajes."
            : "Tu perfil se concentra en elegir partidos, guardar marcadores y revisar tus puntos en la sala activa."}
        </p>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-4">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <article key={step.title} className="rounded-md border border-white/10 bg-white/8 p-3">
              <Icon className="text-sun" size={20} />
              <h3 className="mt-2 font-black">{step.title}</h3>
              <p className="mt-1 text-sm text-white/65">{step.detail}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
