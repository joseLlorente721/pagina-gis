const REGULAR_DAYS = [
  "2026-12-16",
  "2026-12-17",
  "2026-12-18",
  "2026-12-19",
  "2026-12-20",
  "2026-12-21",
  "2026-12-22",
  "2026-12-23",
  "2026-12-24",
];

const EXTRA_DAY = "2026-12-31";

export function openDateFor(index: number, total: number, id?: string) {
  if (id === "year") return EXTRA_DAY;
  if (index < 0 || total <= 1) return EXTRA_DAY;
  if (index >= total - 1) return EXTRA_DAY;
  if (index < REGULAR_DAYS.length) return REGULAR_DAYS[index];
  return EXTRA_DAY;
}

export function todayInBogota() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function spanishDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  return new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long", timeZone: "UTC" }).format(date);
}
