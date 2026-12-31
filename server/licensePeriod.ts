export const SEMESTER_PLAN_DESCRIPTION =
  "Plano semestral. Acesso válido até o fim do semestre-calendário em que o pagamento for confirmado.";

export const ANNUAL_PLAN_DESCRIPTION =
  "Plano anual. Acesso completo por 12 meses a partir da confirmação do pagamento, sem mensalidade.";

function brazilCalendarParts(referenceDate: Date) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
  const parts = formatter.formatToParts(referenceDate);
  const valueFor = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return { year: valueFor("year"), month: valueFor("month"), day: valueFor("day") };
}

/**
 * O plano semestral segue o calendário escolar:
 * Janeiro a junho vencem em 30/06; julho a dezembro vencem em 31/12.
 */
export function getSemesterExpiryDate(referenceDate = new Date()): string {
  const { year, month } = brazilCalendarParts(referenceDate);
  return month <= 6 ? `${year}-06-30` : `${year}-12-31`;
}

export function getSemesterExpiryLabel(referenceDate = new Date()): string {
  const [year, month, day] = getSemesterExpiryDate(referenceDate).split("-");
  return `${day}/${month}/${year}`;
}

/**
 * O plano anual vale por 12 meses corridos a partir da confirmação do pagamento.
 */
export function getAnnualExpiryDate(referenceDate = new Date()): string {
  const { year, month, day } = brazilCalendarParts(referenceDate);
  const targetYear = year + 1;
  const maxDay = new Date(Date.UTC(targetYear, month, 0)).getUTCDate();
  const safeDay = Math.min(day, maxDay);
  const mm = String(month).padStart(2, "0");
  const dd = String(safeDay).padStart(2, "0");
  return `${targetYear}-${mm}-${dd}`;
}

export function getAnnualExpiryLabel(referenceDate = new Date()): string {
  const [year, month, day] = getAnnualExpiryDate(referenceDate).split("-");
  return `${day}/${month}/${year}`;
}

export function isAnnualPlanCode(planCode: string | null | undefined): boolean {
  const normalized = String(planCode || "").toLowerCase();
  return normalized.includes("anual") || normalized.includes("annual");
}

export function getExpiryDateForPlanCode(
  planCode: string | null | undefined,
  referenceDate = new Date(),
): string {
  return isAnnualPlanCode(planCode)
    ? getAnnualExpiryDate(referenceDate)
    : getSemesterExpiryDate(referenceDate);
}

/** Retorna a data atual no fuso horário de Brasília (YYYY-MM-DD). */
export function getTodayBrazilIso(referenceDate = new Date()): string {
  const { year, month, day } = brazilCalendarParts(referenceDate);
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

/**
 * Extrai a data-calendário YYYY-MM-DD sem deslocar fuso horário
 * (evita que 2026-12-31T00:00:00.000Z vire 30/12/2026 no Brasil UTC-3).
 */
export function extractCalendarDateIso(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return value.toISOString().slice(0, 10);
  }
  const str = String(value).trim();
  const isoMatch = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}

export function formatCalendarDateBR(value: unknown): string {
  const iso = extractCalendarDateIso(value);
  if (!iso) return "sem data";
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

/** Uma licença é válida até o fim do dia de expiresAt no horário de Brasília. */
export function isCalendarDateExpired(expiresAt: unknown, referenceDate = new Date()): boolean {
  const expiryIso = extractCalendarDateIso(expiresAt);
  if (!expiryIso) return true;
  return expiryIso < getTodayBrazilIso(referenceDate);
}

export function daysRemainingBrazil(expiresAt: unknown, referenceDate = new Date()): number {
  const expiryIso = extractCalendarDateIso(expiresAt);
  if (!expiryIso) return 0;
  const todayIso = getTodayBrazilIso(referenceDate);
  const expiryUtc = Date.parse(`${expiryIso}T00:00:00.000Z`);
  const todayUtc = Date.parse(`${todayIso}T00:00:00.000Z`);
  return Math.round((expiryUtc - todayUtc) / 86400000);
}
