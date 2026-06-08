import { PrismaClient } from "@prisma/client";
import { fetchOfficialTeamsFromProvider } from "../src/lib/worldcup-api";

const prisma = new PrismaClient();

async function main() {
  const teams = await fetchOfficialTeamsFromProvider();

  for (const team of teams) {
    await prisma.team.upsert({
      where: { code: team.code },
      update: { ...team, qualified: true, apiSource: process.env.WORLDCUP_API_PROVIDER ?? "fallback" },
      create: { ...team, qualified: true, apiSource: process.env.WORLDCUP_API_PROVIDER ?? "fallback" }
    });
  }

  await prisma.team.updateMany({
    where: { code: { notIn: teams.map((team) => team.code) } },
    data: { qualified: false }
  });

  console.log(`Synced ${teams.length} official World Cup 2026 teams.`);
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
