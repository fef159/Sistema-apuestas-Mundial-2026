import clsx from "clsx";

type TeamIdentityProps = {
  code: string;
  flag: string;
  name: string;
  size?: "sm" | "md" | "lg";
  showName?: boolean;
  subtitle?: string;
};

const FLAG_OVERRIDES: Record<string, string> = {
  ENG: "gb",
  SCO: "gb",
  WAL: "gb",
  NIR: "gb",
  IRN: "ir",
  KSA: "sa",
  COD: "cd",
  CPV: "cv",
  RSA: "za",
  CUW: "cw"
};

function flagUrl(code: string, flag: string) {
  const normalized = FLAG_OVERRIDES[code] ?? flag.toLowerCase();
  if (!/^[a-z]{2}$/.test(normalized)) return null;
  return `https://flagcdn.com/w80/${normalized}.png`;
}

export function TeamCrest({ code, flag, name, size = "md" }: TeamIdentityProps) {
  const src = flagUrl(code, flag);
  const sizeClass = {
    sm: "size-9",
    md: "size-12",
    lg: "size-16"
  }[size];

  return (
    <div
      className={clsx(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-white to-mint shadow-soft ring-1 ring-ink/10",
        sizeClass
      )}
      title={name}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={`Bandera de ${name}`} className="h-full w-full object-cover" />
      ) : (
        <span className="text-xs font-black text-grass">{code.slice(0, 3)}</span>
      )}
      <span className="absolute inset-x-2 bottom-1 h-1 rounded-full bg-white/65" />
    </div>
  );
}

export function TeamIdentity({ code, flag, name, size = "md", showName = true, subtitle }: TeamIdentityProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <TeamCrest code={code} flag={flag} name={name} size={size} />
      {showName ? (
        <div className="min-w-0">
          <p className="truncate font-black text-ink">{name}</p>
          {subtitle ? <p className="truncate text-xs font-bold uppercase tracking-wide text-ink/48">{subtitle}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
