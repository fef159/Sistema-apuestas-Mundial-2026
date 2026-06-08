import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { projectMatchMarket } from "@/lib/odds-model";

const ACTIVE_ROOM_COOKIE = "mundial_active_room_id";

export async function getDashboardData(userId?: string) {
  const cookieStore = await cookies();
  const activeRoomId = cookieStore.get(ACTIVE_ROOM_COOKIE)?.value;
  const rooms = await prisma.room.findMany({
    where: userId ? { memberships: { some: { userId } } } : { id: "__none__" },
    include: {
      memberships: { include: { user: true }, orderBy: { createdAt: "asc" } },
      predictions: true
    },
    orderBy: { createdAt: "asc" }
  });

  const selectedRoom = rooms.find((room) => room.id === activeRoomId) ?? rooms[0] ?? null;
  const matches = await prisma.match.findMany({
    where: { stage: { startsWith: "Grupo " } },
    include: { homeTeam: true, awayTeam: true },
    orderBy: { startsAt: "asc" }
  });
  const teams = await prisma.team.findMany({
    where: { qualified: true },
    orderBy: [{ rating: "desc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      code: true,
      flag: true,
      confed: true,
      group: true,
      fifaRank: true,
      rating: true
    }
  });
  const officialTeams = await prisma.team.count({ where: { qualified: true } });

  const predictions = selectedRoom
    ? await prisma.prediction.findMany({
        where: { roomId: selectedRoom.id },
        include: { user: true, match: { include: { homeTeam: true, awayTeam: true } } },
        orderBy: [{ match: { startsAt: "asc" } }, { user: { name: "asc" } }]
      })
    : [];

  const leaderboard = selectedRoom
    ? selectedRoom.memberships
        .map((membership) => {
          const userPredictions = predictions.filter((prediction) => prediction.userId === membership.userId);
          return {
            user: membership.user,
            role: membership.role,
            points: userPredictions.reduce((sum, prediction) => sum + prediction.totalPoints, 0),
            exact: userPredictions.filter((prediction) => prediction.scoringNotes.includes("Resultado exacto")).length,
            predictions: userPredictions.length
          };
        })
        .sort((a, b) => b.points - a.points)
    : [];

  const matchProjections = new Map(
    matches.map((match) => [match.id, projectMatchMarket(match.homeTeam, match.awayTeam)])
  );

  return { rooms, selectedRoom, matches, predictions, leaderboard, matchProjections, officialTeams, teams };
}
