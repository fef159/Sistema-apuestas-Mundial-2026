import { OFFICIAL_TEAM_CODES, OFFICIAL_WORLD_CUP_2026_TEAMS, type OfficialTeam } from "@/lib/official-teams";

type RemoteTeam = Partial<OfficialTeam> & {
  id?: string | number;
  name?: string;
  country?: string;
  code?: string;
  abbreviation?: string;
  fifa_code?: string;
  flag?: string;
  group?: string;
};

function normalize(remote: RemoteTeam): OfficialTeam | null {
  const code = String(remote.code ?? remote.abbreviation ?? remote.fifa_code ?? "").toUpperCase();
  const official = OFFICIAL_WORLD_CUP_2026_TEAMS.find(
    (team) => team.code === code || team.name.toLowerCase() === String(remote.name ?? remote.country ?? "").toLowerCase()
  );

  if (!official || !OFFICIAL_TEAM_CODES.has(official.code)) return null;

  return {
    ...official,
    group: String(remote.group ?? official.group ?? ""),
    apiSource: undefined
  } as OfficialTeam;
}

export async function fetchOfficialTeamsFromProvider(): Promise<OfficialTeam[]> {
  const provider = process.env.WORLDCUP_API_PROVIDER ?? "fallback";

  if (provider === "balldontlie" && process.env.BALLDONTLIE_API_KEY) {
    const response = await fetch("https://api.balldontlie.io/fifa/worldcup/v1/teams?seasons[]=2026", {
      headers: { Authorization: process.env.BALLDONTLIE_API_KEY },
      cache: "no-store"
    });
    if (!response.ok) throw new Error(`BALLDONTLIE teams request failed: ${response.status}`);
    const json = await response.json();
    const teams: RemoteTeam[] = Array.isArray(json.data) ? json.data : [];
    return teams.map(normalize).filter((team): team is OfficialTeam => Boolean(team));
  }

  if (provider === "wc2026api" && process.env.WC2026_API_KEY) {
    const response = await fetch("https://api.wc2026api.com/teams", {
      headers: { Authorization: `Bearer ${process.env.WC2026_API_KEY}` },
      cache: "no-store"
    });
    if (!response.ok) throw new Error(`WC2026 teams request failed: ${response.status}`);
    const json = await response.json();
    const teams: RemoteTeam[] = Array.isArray(json) ? json : json.teams ?? json.data ?? [];
    return teams.map(normalize).filter((team): team is OfficialTeam => Boolean(team));
  }

  return OFFICIAL_WORLD_CUP_2026_TEAMS;
}
