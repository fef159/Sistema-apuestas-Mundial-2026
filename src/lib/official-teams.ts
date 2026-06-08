export type OfficialTeam = {
  name: string;
  code: string;
  flag: string;
  confed: string;
  group?: string;
  fifaRank?: number;
  rating: number;
  attack: number;
  defense: number;
};

export const OFFICIAL_WORLD_CUP_2026_TEAMS: OfficialTeam[] = [
  { name: "Canada", code: "CAN", flag: "CA", confed: "HOST", group: "B", fifaRank: 31, rating: 1680, attack: 1.08, defense: 1.02 },
  { name: "Mexico", code: "MEX", flag: "MX", confed: "HOST", group: "A", fifaRank: 15, rating: 1750, attack: 1.14, defense: 0.96 },
  { name: "United States", code: "USA", flag: "US", confed: "HOST", group: "D", fifaRank: 16, rating: 1740, attack: 1.13, defense: 0.98 },
  { name: "Australia", code: "AUS", flag: "AU", confed: "AFC", group: "D", fifaRank: 24, rating: 1698, attack: 1.04, defense: 0.99 },
  { name: "Iraq", code: "IRQ", flag: "IQ", confed: "AFC", group: "I", fifaRank: 58, rating: 1560, attack: 0.92, defense: 1.08 },
  { name: "IR Iran", code: "IRN", flag: "IR", confed: "AFC", group: "G", fifaRank: 20, rating: 1718, attack: 1.08, defense: 0.98 },
  { name: "Japan", code: "JPN", flag: "JP", confed: "AFC", group: "F", fifaRank: 18, rating: 1730, attack: 1.14, defense: 0.94 },
  { name: "Jordan", code: "JOR", flag: "JO", confed: "AFC", group: "J", fifaRank: 64, rating: 1535, attack: 0.9, defense: 1.1 },
  { name: "Korea Republic", code: "KOR", flag: "KR", confed: "AFC", group: "A", fifaRank: 23, rating: 1702, attack: 1.09, defense: 0.98 },
  { name: "Qatar", code: "QAT", flag: "QA", confed: "AFC", group: "B", fifaRank: 53, rating: 1580, attack: 0.97, defense: 1.07 },
  { name: "Saudi Arabia", code: "KSA", flag: "SA", confed: "AFC", group: "H", fifaRank: 59, rating: 1555, attack: 0.94, defense: 1.08 },
  { name: "Uzbekistan", code: "UZB", flag: "UZ", confed: "AFC", group: "K", fifaRank: 57, rating: 1564, attack: 0.95, defense: 1.06 },
  { name: "Algeria", code: "ALG", flag: "DZ", confed: "CAF", group: "J", fifaRank: 37, rating: 1640, attack: 1.03, defense: 1.01 },
  { name: "Cabo Verde", code: "CPV", flag: "CV", confed: "CAF", group: "H", fifaRank: 71, rating: 1510, attack: 0.88, defense: 1.12 },
  { name: "Congo DR", code: "COD", flag: "CD", confed: "CAF", group: "K", fifaRank: 61, rating: 1548, attack: 0.93, defense: 1.08 },
  { name: "Cote d'Ivoire", code: "CIV", flag: "CI", confed: "CAF", group: "E", fifaRank: 41, rating: 1628, attack: 1.02, defense: 1.02 },
  { name: "Egypt", code: "EGY", flag: "EG", confed: "CAF", group: "G", fifaRank: 33, rating: 1660, attack: 1.05, defense: 1.0 },
  { name: "Ghana", code: "GHA", flag: "GH", confed: "CAF", group: "L", fifaRank: 66, rating: 1530, attack: 0.92, defense: 1.1 },
  { name: "Morocco", code: "MAR", flag: "MA", confed: "CAF", group: "C", fifaRank: 12, rating: 1770, attack: 1.16, defense: 0.92 },
  { name: "Senegal", code: "SEN", flag: "SN", confed: "CAF", group: "I", fifaRank: 19, rating: 1722, attack: 1.1, defense: 0.96 },
  { name: "South Africa", code: "RSA", flag: "ZA", confed: "CAF", group: "A", fifaRank: 56, rating: 1570, attack: 0.96, defense: 1.06 },
  { name: "Tunisia", code: "TUN", flag: "TN", confed: "CAF", group: "F", fifaRank: 49, rating: 1590, attack: 0.96, defense: 1.04 },
  { name: "Curacao", code: "CUW", flag: "CW", confed: "CONCACAF", group: "E", fifaRank: 89, rating: 1450, attack: 0.82, defense: 1.18 },
  { name: "Haiti", code: "HAI", flag: "HT", confed: "CONCACAF", group: "C", fifaRank: 83, rating: 1472, attack: 0.84, defense: 1.16 },
  { name: "Panama", code: "PAN", flag: "PA", confed: "CONCACAF", group: "L", fifaRank: 34, rating: 1655, attack: 1.0, defense: 1.02 },
  { name: "Argentina", code: "ARG", flag: "AR", confed: "CONMEBOL", group: "J", fifaRank: 1, rating: 1905, attack: 1.34, defense: 0.78 },
  { name: "Brazil", code: "BRA", flag: "BR", confed: "CONMEBOL", group: "C", fifaRank: 5, rating: 1845, attack: 1.28, defense: 0.84 },
  { name: "Colombia", code: "COL", flag: "CO", confed: "CONMEBOL", group: "K", fifaRank: 13, rating: 1765, attack: 1.14, defense: 0.94 },
  { name: "Ecuador", code: "ECU", flag: "EC", confed: "CONMEBOL", group: "E", fifaRank: 27, rating: 1688, attack: 1.04, defense: 0.98 },
  { name: "Paraguay", code: "PAR", flag: "PY", confed: "CONMEBOL", group: "D", fifaRank: 43, rating: 1618, attack: 0.96, defense: 1.02 },
  { name: "Uruguay", code: "URU", flag: "UY", confed: "CONMEBOL", group: "H", fifaRank: 11, rating: 1782, attack: 1.15, defense: 0.92 },
  { name: "New Zealand", code: "NZL", flag: "NZ", confed: "OFC", group: "G", fifaRank: 86, rating: 1462, attack: 0.83, defense: 1.17 },
  { name: "Austria", code: "AUT", flag: "AT", confed: "UEFA", group: "J", fifaRank: 22, rating: 1708, attack: 1.08, defense: 0.98 },
  { name: "Belgium", code: "BEL", flag: "BE", confed: "UEFA", group: "G", fifaRank: 8, rating: 1810, attack: 1.24, defense: 0.88 },
  { name: "Bosnia and Herzegovina", code: "BIH", flag: "BA", confed: "UEFA", group: "B", fifaRank: 62, rating: 1545, attack: 0.93, defense: 1.08 },
  { name: "Croatia", code: "CRO", flag: "HR", confed: "UEFA", group: "L", fifaRank: 10, rating: 1790, attack: 1.14, defense: 0.9 },
  { name: "Czechia", code: "CZE", flag: "CZ", confed: "UEFA", group: "A", fifaRank: 35, rating: 1650, attack: 1.0, defense: 1.01 },
  { name: "England", code: "ENG", flag: "GB-ENG", confed: "UEFA", group: "L", fifaRank: 4, rating: 1860, attack: 1.3, defense: 0.82 },
  { name: "France", code: "FRA", flag: "FR", confed: "UEFA", group: "I", fifaRank: 2, rating: 1895, attack: 1.33, defense: 0.8 },
  { name: "Germany", code: "GER", flag: "DE", confed: "UEFA", group: "E", fifaRank: 9, rating: 1802, attack: 1.22, defense: 0.9 },
  { name: "Netherlands", code: "NED", flag: "NL", confed: "UEFA", group: "F", fifaRank: 7, rating: 1818, attack: 1.2, defense: 0.88 },
  { name: "Norway", code: "NOR", flag: "NO", confed: "UEFA", group: "I", fifaRank: 28, rating: 1684, attack: 1.13, defense: 1.0 },
  { name: "Portugal", code: "POR", flag: "PT", confed: "UEFA", group: "K", fifaRank: 6, rating: 1830, attack: 1.25, defense: 0.86 },
  { name: "Scotland", code: "SCO", flag: "GB-SCT", confed: "UEFA", group: "C", fifaRank: 39, rating: 1635, attack: 0.99, defense: 1.02 },
  { name: "Spain", code: "ESP", flag: "ES", confed: "UEFA", group: "H", fifaRank: 3, rating: 1880, attack: 1.28, defense: 0.82 },
  { name: "Sweden", code: "SWE", flag: "SE", confed: "UEFA", group: "F", fifaRank: 29, rating: 1678, attack: 1.04, defense: 1.0 },
  { name: "Switzerland", code: "SUI", flag: "CH", confed: "UEFA", group: "B", fifaRank: 17, rating: 1734, attack: 1.08, defense: 0.96 },
  { name: "Turkiye", code: "TUR", flag: "TR", confed: "UEFA", group: "D", fifaRank: 26, rating: 1692, attack: 1.07, defense: 1.0 }
];

export const OFFICIAL_TEAM_CODES = new Set(OFFICIAL_WORLD_CUP_2026_TEAMS.map((team) => team.code));
