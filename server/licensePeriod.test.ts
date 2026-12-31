import { describe, expect, it } from "vitest";
import {
  daysRemainingBrazil,
  formatCalendarDateBR,
  getSemesterExpiryDate,
  getSemesterExpiryLabel,
  isCalendarDateExpired,
} from "./licensePeriod";
import { isLicenseActive } from "./db.licenses";

describe("validade do plano semestral por calendário", () => {
  it("vence em 30/06 para pagamentos confirmados no primeiro semestre", () => {
    expect(getSemesterExpiryDate(new Date("2026-03-15T15:00:00Z"))).toBe("2026-06-30");
    expect(getSemesterExpiryLabel(new Date("2026-06-30T15:00:00Z"))).toBe("30/06/2026");
  });

  it("vence em 31/12 para pagamentos confirmados no segundo semestre", () => {
    expect(getSemesterExpiryDate(new Date("2026-09-18T15:00:00Z"))).toBe("2026-12-31");
    expect(getSemesterExpiryDate(new Date("2027-07-01T15:00:00Z"))).toBe("2027-12-31");
  });

  it("expira corretamente licenças do dia 30 quando já é dia 31 no Brasil (sem deslocar fuso)", () => {
    const dec31MorningBRT = new Date("2026-12-31T11:30:00Z"); // 08:30 BRT
    expect(isCalendarDateExpired("2026-12-30", dec31MorningBRT)).toBe(true);
    expect(isLicenseActive({ active: 1, expiresAt: new Date("2026-12-30T00:00:00.000Z") }, dec31MorningBRT)).toBe(false);
    expect(daysRemainingBrazil("2026-12-30", dec31MorningBRT)).toBe(-1);

    // Licença de 31/12 continua válida às 23:30 BRT (já 01/01 02:30 UTC) e exibe 31/12/2026 (não 30/12!)
    const dec31LateNightBRT = new Date("2027-01-01T02:30:00Z"); // 23:30 BRT de 31/12
    expect(isCalendarDateExpired("2026-12-31", dec31LateNightBRT)).toBe(false);
    expect(isLicenseActive({ active: 1, expiresAt: new Date("2026-12-31T00:00:00.000Z") }, dec31LateNightBRT)).toBe(true);
    expect(formatCalendarDateBR(new Date("2026-12-31T00:00:00.000Z"))).toBe("31/12/2026");

    // E expira às 00:05 BRT de 01/01/2027
    const jan1EarlyBRT = new Date("2027-01-01T03:05:00Z");
    expect(isCalendarDateExpired("2026-12-31", jan1EarlyBRT)).toBe(true);
    expect(isLicenseActive({ active: 1, expiresAt: new Date("2026-12-31T00:00:00.000Z") }, jan1EarlyBRT)).toBe(false);
  });
});
