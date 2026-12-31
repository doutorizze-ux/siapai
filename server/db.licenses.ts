import { getDb } from "./db";
import { type InsertLicense, type License, type ProductSettings } from "../drizzle/schema";
import { nanoid } from "nanoid";
import {
  ANNUAL_PLAN_DESCRIPTION,
  getExpiryDateForPlanCode,
  getSemesterExpiryDate,
  getTodayBrazilIso,
  isCalendarDateExpired,
  SEMESTER_PLAN_DESCRIPTION,
} from "./licensePeriod";

// O schema SQL usa snake_case; manter este nome centralizado evita divergência
// entre a rotina de inicialização e as consultas de produção.
export const PRODUCT_SETTINGS_TABLE = "product_settings";

export function productSettingsSelectSql() {
  return `SELECT * FROM ${PRODUCT_SETTINGS_TABLE} LIMIT 1`;
}

export async function createLicense(input: InsertLicense): Promise<License> {
  const pool = getDbOrThrow();
  const code = input.code && input.code.trim().length > 0 ? input.code : `PP-${nanoid(12).toUpperCase()}`;
  await pool.query(
    `INSERT INTO licenses (code, email, active, planCode, customerId, paymentId, startDate, expiresAt, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [code, input.email, input.active ?? 0, input.planCode, input.customerId ?? null, input.paymentId ?? null, input.startDate, input.expiresAt]
  );
  const [rows] = await pool.query(
    `SELECT * FROM licenses WHERE code = ? LIMIT 1`,
    [code]
  );
  const arr = rows as unknown[];
  if (arr.length === 0) throw new Error("Falha ao criar licença");
  return arr[0] as License;
}

export async function getLicenseByCode(code: string) {
  const pool = getDbOrThrow();
  const [rows] = await pool.query(
    `SELECT * FROM licenses WHERE code = ? LIMIT 1`,
    [code.trim().toUpperCase()]
  );
  const arr = rows as unknown[];
  return arr.length > 0 ? arr[0] as License : undefined;
}

let lastExpiredSweepIso = "";
let lastExpiredSweepAt = 0;

/**
 * Desativa automaticamente no MySQL qualquer licença cuja data de validade
 * já passou no calendário de Brasília (expiresAt < hoje).
 */
export async function deactivateExpiredLicenses(force = false): Promise<void> {
  const todayIso = getTodayBrazilIso();
  const now = Date.now();
  if (!force && lastExpiredSweepIso === todayIso && now - lastExpiredSweepAt < 60_000) {
    return;
  }
  const pool = getDbOrThrow();
  await pool.query(
    `UPDATE licenses SET active = 0, updatedAt = NOW() WHERE active = 1 AND expiresAt < ?`,
    [todayIso]
  );
  lastExpiredSweepIso = todayIso;
  lastExpiredSweepAt = now;
}

export async function getLicensesByEmail(email: string) {
  await deactivateExpiredLicenses().catch(() => {});
  const pool = getDbOrThrow();
  const normalized = email.trim().toLowerCase();
  const [rows] = await pool.query(
    `SELECT * FROM licenses WHERE LOWER(email) = ? ORDER BY createdAt DESC`,
    [normalized]
  );
  return rows as unknown[] as License[];
}

export async function getAllLicenses() {
  await deactivateExpiredLicenses(true).catch(() => {});
  const pool = getDbOrThrow();
  const [rows] = await pool.query(
    `SELECT * FROM licenses ORDER BY createdAt DESC`
  );
  return rows as unknown[] as License[];
}

export async function updateLicense(id: number, patch: { active?: number; email?: string; expiresAt?: Date | string; customerId?: string | null; paymentId?: string | null; startDate?: Date | string | null; boundSiapName?: string | null; boundDeviceSeed?: string | null }) {
  const pool = getDbOrThrow();
  const parts: string[] = [];
  const values: unknown[] = [];
  for (const [key, value] of Object.entries(patch)) {
    if (value !== undefined) {
      parts.push(`${key} = ?`);
      values.push(value);
    }
  }
  if (parts.length === 0) return;
  parts.push(`updatedAt = NOW()`);
  values.push(id);
  await pool.query(
    `UPDATE licenses SET ${parts.join(", ")} WHERE id = ?`,
    values
  );
}

export async function deleteLicense(id: number) {
  const pool = getDbOrThrow();
  await pool.query(`DELETE FROM licenses WHERE id = ?`, [id]);
}

export async function getProductSettings(): Promise<ProductSettings> {
  const pool = getDbOrThrow();
  const [rows] = await pool.query(
    productSettingsSelectSql()
  );
  const arr = rows as unknown[];
  if (arr.length === 0) {
    return await createDefaultSettings();
  }
  return arr[0] as ProductSettings;
}

export async function updateProductSettings(patch: Partial<ProductSettings>) {
  const pool = getDbOrThrow();
  const [rows] = await pool.query(
    productSettingsSelectSql()
  );
  const arr = rows as unknown[];
  const current = arr.length > 0 ? arr[0] as ProductSettings : undefined;
  if (!current) {
    await createDefaultSettings();
    return;
  }
  const parts: string[] = [];
  const values: unknown[] = [];
  for (const [key, value] of Object.entries(patch)) {
    if (value !== undefined) {
      parts.push(`${key} = ?`);
      values.push(value);
    }
  }
  if (parts.length === 0) return;
  values.push(current.id);
  await pool.query(
    `UPDATE ${PRODUCT_SETTINGS_TABLE} SET ${parts.join(", ")} WHERE id = ?`,
    values
  );
}

async function createDefaultSettings(): Promise<ProductSettings> {
  const pool = getDbOrThrow();
  await pool.query(
    `INSERT INTO ${PRODUCT_SETTINGS_TABLE} (name, priceCents, installmentCount, currency, description, annualEnabled, annualPriceCents, annualDescription, expiryDate, asaasMode)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ["Educa-IA", 15990, 6, "BRL", SEMESTER_PLAN_DESCRIPTION, 1, 24990, ANNUAL_PLAN_DESCRIPTION, new Date("2026-12-31T00:00:00Z"), "sandbox"]
  );
  const [rows] = await pool.query(
    productSettingsSelectSql()
  );
  const arr = rows as unknown[];
  return arr[0] as ProductSettings;
}

export function isLicenseActive(l: Pick<License, "active" | "expiresAt">, referenceDate = new Date()): boolean {
  if (l.active !== 1) return false;
  return !isCalendarDateExpired(l.expiresAt, referenceDate);
}

export async function activateLicenseByPayment(email: string, paymentId: string, customerId?: string) {
  const rows = await getLicensesByEmail(email);
  const pending = rows.find((r) => r.paymentId === paymentId && r.active === 0);
  if (pending) {
    await updateLicense(pending.id, {
      active: 1,
      startDate: new Date().toISOString().slice(0, 10),
      expiresAt: getExpiryDateForPlanCode(pending.planCode),
    });
    return { activated: true, licenseId: pending.id };
  }
  if (customerId) {
    const anyActive = rows.find((r) => r.customerId === customerId && isLicenseActive(r));
    if (anyActive) return { activated: false, alreadyActive: true };
  }
  const code = `PP-${nanoid(12).toUpperCase()}`;
  await dbInsertLicense({
    email: email.trim().toLowerCase(),
    code,
    active: 1,
    planCode: "planejapro",
    startDate: new Date(),
    expiresAt: getSemesterExpiryDate(),
    customerId: customerId ?? null,
    paymentId,
  } as never);
  return { activated: true, licenseId: null };
}

async function dbInsertLicense(input: InsertLicense) {
  const pool = getDbOrThrow();
  await pool.query(
    `INSERT INTO licenses (code, email, active, planCode, customerId, paymentId, startDate, expiresAt, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [input.code, input.email, input.active, input.planCode, input.customerId, input.paymentId, input.startDate, input.expiresAt]
  );
}

function getDbOrThrow() {
  return getDb();
}
