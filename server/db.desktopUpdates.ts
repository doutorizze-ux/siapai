import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getDb } from "./db";

const CHUNK_RAW_BYTES = 384 * 1024; // 384 KB binários (~512 KB base64) — seguro para qualquer max_allowed_packet
const VAULT_MAGIC = "EDUCAIA1";

export interface VaultManifest {
  version: string;
  sha256: string;
  signature: string;
  sizeBytes?: number;
  builtAt?: string;
  [key: string]: unknown;
}

export interface DesktopVaultReleaseSummary {
  id: number;
  version: string;
  sha256: string;
  sizeBytes: number;
  notes: string | null;
  isActive: boolean;
  uploadedBy: string | null;
  createdAt: string;
}

export interface ActiveDesktopVault {
  source: "admin" | "builtin";
  id: number | null;
  version: string;
  sha256: string;
  sizeBytes: number;
  notes: string | null;
  createdAt: string | null;
  manifestJson: string;
  vaultBuffer: Buffer;
}

let cachedActiveVault: ActiveDesktopVault | null = null;
let tablesEnsured = false;

export function clearDesktopVaultCache(): void {
  cachedActiveVault = null;
}

export function getBuiltinDesktopUpdatesDir(): string {
  return process.env.DESKTOP_UPDATES_DIR?.trim() || path.join(process.cwd(), "server", "desktop-updates");
}

export function validateDesktopVaultPayload(input: {
  manifestJson: string;
  vaultBase64: string;
}): {
  manifest: VaultManifest;
  normalizedManifestJson: string;
  vaultBuffer: Buffer;
  sha256: string;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input.manifestJson);
  } catch {
    throw new Error("O arquivo vault-manifest.json não é um JSON válido.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Estrutura inválida no vault-manifest.json.");
  }

  const manifest = parsed as VaultManifest;
  const version = String(manifest.version || "").trim();
  const declaredSha = String(manifest.sha256 || "").trim().toLowerCase();
  const signature = String(manifest.signature || "").trim();

  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) {
    throw new Error("Versão inválida no manifesto (use formato X.Y.Z, ex.: 1.3.1).");
  }
  if (!/^[a-f0-9]{64}$/.test(declaredSha)) {
    throw new Error("SHA-256 inválido no vault-manifest.json.");
  }
  if (signature.length < 40) {
    throw new Error("Assinatura digital Ed25519 ausente ou inválida no manifesto.");
  }

  const cleanBase64 = input.vaultBase64.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
  const vaultBuffer = Buffer.from(cleanBase64, "base64");
  if (vaultBuffer.length < 64) {
    throw new Error("O arquivo vault.bin está vazio ou corrompido.");
  }
  if (vaultBuffer.length > 20 * 1024 * 1024) {
    throw new Error("O arquivo vault.bin excede o limite de 20 MB.");
  }

  const magic = vaultBuffer.subarray(0, 8).toString("ascii");
  if (magic !== VAULT_MAGIC) {
    throw new Error("O arquivo enviado não é um cofre Educa-IA válido (assinatura EDUCAIA1 ausente).");
  }

  const actualSha = crypto.createHash("sha256").update(vaultBuffer).digest("hex");
  if (actualSha !== declaredSha) {
    throw new Error(
      "O arquivo vault.bin não corresponde ao vault-manifest.json enviado (SHA-256 diferente). Envie o par gerado no mesmo build."
    );
  }

  const normalizedManifest: VaultManifest = {
    ...manifest,
    version,
    sha256: actualSha,
    signature,
    sizeBytes: vaultBuffer.length,
  };

  return {
    manifest: normalizedManifest,
    normalizedManifestJson: JSON.stringify(normalizedManifest, null, 2),
    vaultBuffer,
    sha256: actualSha,
  };
}

async function ensureDesktopVaultTables(): Promise<void> {
  if (tablesEnsured) return;
  const pool = getDb();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS desktop_vault_releases (
      id INT AUTO_INCREMENT PRIMARY KEY,
      version VARCHAR(32) NOT NULL,
      sha256 CHAR(64) NOT NULL,
      signature VARCHAR(512) NOT NULL,
      sizeBytes INT NOT NULL,
      manifestJson TEXT NOT NULL,
      notes VARCHAR(500) NULL,
      isActive TINYINT(1) NOT NULL DEFAULT 0,
      uploadedBy VARCHAR(320) NULL,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      KEY idx_desktop_vault_active (isActive, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS desktop_vault_chunks (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      releaseId INT NOT NULL,
      chunkIndex INT NOT NULL,
      dataBase64 MEDIUMTEXT NOT NULL,
      UNIQUE KEY uq_desktop_vault_chunk (releaseId, chunkIndex),
      CONSTRAINT fk_desktop_vault_chunks_release FOREIGN KEY (releaseId) REFERENCES desktop_vault_releases(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  tablesEnsured = true;
}

function readBuiltinDesktopVault(): ActiveDesktopVault | null {
  try {
    const dir = getBuiltinDesktopUpdatesDir();
    const manifestPath = path.join(dir, "vault-manifest.json");
    const binPath = path.join(dir, "vault.bin");
    if (!fs.existsSync(manifestPath) || !fs.existsSync(binPath)) return null;
    const manifestJson = fs.readFileSync(manifestPath, "utf8");
    const parsed = JSON.parse(manifestJson) as VaultManifest;
    const vaultBuffer = fs.readFileSync(binPath);
    return {
      source: "builtin",
      id: null,
      version: String(parsed.version || "1.3.0"),
      sha256: String(parsed.sha256 || crypto.createHash("sha256").update(vaultBuffer).digest("hex")),
      sizeBytes: vaultBuffer.length,
      notes: "Pacote padrão embutido no servidor",
      createdAt: typeof parsed.builtAt === "string" ? parsed.builtAt : null,
      manifestJson,
      vaultBuffer,
    };
  } catch (err) {
    console.error("[desktopUpdates] erro ao ler cofre embutido:", err);
    return null;
  }
}

export async function getActiveDesktopVault(): Promise<ActiveDesktopVault | null> {
  if (cachedActiveVault) return cachedActiveVault;

  try {
    await ensureDesktopVaultTables();
    const pool = getDb();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, version, sha256, sizeBytes, manifestJson, notes, createdAt
       FROM desktop_vault_releases
       WHERE isActive = 1
       ORDER BY id DESC
       LIMIT 1`
    );

    if (rows.length > 0) {
      const row = rows[0];
      const [chunkRows] = await pool.query<RowDataPacket[]>(
        `SELECT dataBase64 FROM desktop_vault_chunks WHERE releaseId = ? ORDER BY chunkIndex ASC`,
        [row.id]
      );
      if (chunkRows.length > 0) {
        const buffers = chunkRows.map((c) => Buffer.from(String(c.dataBase64 || ""), "base64"));
        const vaultBuffer = Buffer.concat(buffers);
        const actualSha = crypto.createHash("sha256").update(vaultBuffer).digest("hex");
        if (actualSha === String(row.sha256).toLowerCase()) {
          cachedActiveVault = {
            source: "admin",
            id: Number(row.id),
            version: String(row.version),
            sha256: String(row.sha256),
            sizeBytes: Number(row.sizeBytes) || vaultBuffer.length,
            notes: row.notes ? String(row.notes) : null,
            createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
            manifestJson: String(row.manifestJson),
            vaultBuffer,
          };
          return cachedActiveVault;
        }
        console.error(`[desktopUpdates] SHA-256 divergente no release #${row.id}, usando fallback embutido.`);
      }
    }
  } catch (err) {
    console.error("[desktopUpdates] falha ao consultar banco, usando fallback embutido:", err);
  }

  const builtin = readBuiltinDesktopVault();
  if (builtin) {
    cachedActiveVault = builtin;
  }
  return builtin;
}

export async function publishDesktopVaultRelease(input: {
  manifestJson: string;
  vaultBase64: string;
  notes?: string;
  uploadedBy?: string | null;
}): Promise<DesktopVaultReleaseSummary> {
  const validated = validateDesktopVaultPayload(input);
  await ensureDesktopVaultTables();

  const pool = getDb();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [insertRes] = await conn.query<ResultSetHeader>(
      `INSERT INTO desktop_vault_releases
         (version, sha256, signature, sizeBytes, manifestJson, notes, isActive, uploadedBy)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
      [
        validated.manifest.version,
        validated.sha256,
        validated.manifest.signature,
        validated.vaultBuffer.length,
        validated.normalizedManifestJson,
        input.notes?.trim() ? input.notes.trim().slice(0, 500) : null,
        input.uploadedBy?.trim() ? input.uploadedBy.trim().slice(0, 320) : null,
      ]
    );
    const releaseId = Number(insertRes.insertId);

    const totalChunks = Math.ceil(validated.vaultBuffer.length / CHUNK_RAW_BYTES);
    for (let i = 0; i < totalChunks; i++) {
      const slice = validated.vaultBuffer.subarray(i * CHUNK_RAW_BYTES, (i + 1) * CHUNK_RAW_BYTES);
      await conn.query(
        `INSERT INTO desktop_vault_chunks (releaseId, chunkIndex, dataBase64) VALUES (?, ?, ?)`,
        [releaseId, i, slice.toString("base64")]
      );
    }

    await conn.query(`UPDATE desktop_vault_releases SET isActive = 0 WHERE id <> ?`, [releaseId]);
    await conn.query(`UPDATE desktop_vault_releases SET isActive = 1 WHERE id = ?`, [releaseId]);
    await conn.commit();

    clearDesktopVaultCache();

    return {
      id: releaseId,
      version: validated.manifest.version,
      sha256: validated.sha256,
      sizeBytes: validated.vaultBuffer.length,
      notes: input.notes?.trim() ? input.notes.trim().slice(0, 500) : null,
      isActive: true,
      uploadedBy: input.uploadedBy?.trim() || null,
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function listDesktopVaultReleases(): Promise<{
  active: {
    source: "admin" | "builtin" | "none";
    id: number | null;
    version: string | null;
    sha256: string | null;
    sizeBytes: number;
    notes: string | null;
    createdAt: string | null;
  };
  releases: DesktopVaultReleaseSummary[];
}> {
  await ensureDesktopVaultTables();
  const pool = getDb();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, version, sha256, sizeBytes, notes, isActive, uploadedBy, createdAt
     FROM desktop_vault_releases
     ORDER BY id DESC
     LIMIT 30`
  );

  const releases: DesktopVaultReleaseSummary[] = rows.map((r) => ({
    id: Number(r.id),
    version: String(r.version),
    sha256: String(r.sha256),
    sizeBytes: Number(r.sizeBytes) || 0,
    notes: r.notes ? String(r.notes) : null,
    isActive: Number(r.isActive) === 1,
    uploadedBy: r.uploadedBy ? String(r.uploadedBy) : null,
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
  }));

  const activeDb = releases.find((r) => r.isActive);
  if (activeDb) {
    return {
      active: {
        source: "admin",
        id: activeDb.id,
        version: activeDb.version,
        sha256: activeDb.sha256,
        sizeBytes: activeDb.sizeBytes,
        notes: activeDb.notes,
        createdAt: activeDb.createdAt,
      },
      releases,
    };
  }

  const builtin = readBuiltinDesktopVault();
  if (builtin) {
    return {
      active: {
        source: "builtin",
        id: null,
        version: builtin.version,
        sha256: builtin.sha256,
        sizeBytes: builtin.sizeBytes,
        notes: builtin.notes,
        createdAt: builtin.createdAt,
      },
      releases,
    };
  }

  return {
    active: {
      source: "none",
      id: null,
      version: null,
      sha256: null,
      sizeBytes: 0,
      notes: null,
      createdAt: null,
    },
    releases,
  };
}

export async function activateDesktopVaultRelease(id: number): Promise<void> {
  await ensureDesktopVaultTables();
  const pool = getDb();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id FROM desktop_vault_releases WHERE id = ? LIMIT 1`,
    [id]
  );
  if (rows.length === 0) {
    throw new Error("Versão não encontrada.");
  }
  await pool.query(`UPDATE desktop_vault_releases SET isActive = 0`);
  await pool.query(`UPDATE desktop_vault_releases SET isActive = 1 WHERE id = ?`, [id]);
  clearDesktopVaultCache();
}

export async function deleteDesktopVaultRelease(id: number): Promise<void> {
  await ensureDesktopVaultTables();
  const pool = getDb();
  await pool.query(`DELETE FROM desktop_vault_releases WHERE id = ?`, [id]);
  clearDesktopVaultCache();
}
