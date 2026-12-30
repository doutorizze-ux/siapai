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
