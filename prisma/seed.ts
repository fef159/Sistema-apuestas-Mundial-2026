import { PrismaClient } from "@prisma/client";
import { OFFICIAL_WORLD_CUP_2026_TEAMS } from "../src/lib/official-teams";

const prisma = new PrismaClient();

async function main() {
  for (const team of OFFICIAL_WORLD_CUP_2026_TEAMS) {
    await prisma.team.upsert({
      where: { code: team.code },
      update: { ...team, qualified: true, apiSource: "official-fifa-fallback" },
      create: { ...team, qualified: true, apiSource: "official-fifa-fallback" }
    });
  }

  const allTeams = await prisma.team.findMany();
  const byName = new Map(allTeams.map((team) => [team.name, team]));

  const fixtures: Array<[string, string, string, string]> = [];
  const start = new Date("2026-06-11T18:00:00.000Z");
  const pairings = [
    [0, 1],
    [2, 3],
    [0, 2],
    [1, 3],
    [0, 3],
    [1, 2]
  ];

  for (const group of "ABCDEFGHIJKL") {
    const groupTeams = OFFICIAL_WORLD_CUP_2026_TEAMS.filter((team) => team.group === group);
    for (const [pairIndex, [homeIndex, awayIndex]] of pairings.entries()) {
      const matchDate = new Date(start);
      matchDate.setUTCDate(start.getUTCDate() + Math.floor((fixtures.length * 1.35)));
      matchDate.setUTCHours(17 + ((fixtures.length % 3) * 3), 0, 0, 0);
      fixtures.push([
        `Grupo ${group}`,
        groupTeams[homeIndex].name,
        groupTeams[awayIndex].name,
        matchDate.toISOString()
      ]);
    }
  }

  for (const [stage, home, away, startsAt] of fixtures) {
    const homeTeam = byName.get(home);
    const awayTeam = byName.get(away);
    if (!homeTeam || !awayTeam) throw new Error("Missing seed team");

    await prisma.match.upsert({
      where: { homeTeamId_awayTeamId_stage: { homeTeamId: homeTeam.id, awayTeamId: awayTeam.id, stage } },
      update: { startsAt: new Date(startsAt) },
      create: {
        stage,
        homeTeamId: homeTeam.id,
        awayTeamId: awayTeam.id,
        startsAt: new Date(startsAt)
      }
    });
  }

  const owner = await prisma.user.upsert({
    where: { email: "jaime@demo.com" },
    update: { accountRole: "ADMIN" },
    create: { name: "Jaime Farfan", email: "jaime@demo.com", avatarColor: "#2f7d4f", accountRole: "ADMIN" }
  });

  console.log(`Seeded ${allTeams.length} teams, ${fixtures.length} group matches and admin user ${owner.email}.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
