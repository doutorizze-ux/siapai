export const DEFAULT_DESKTOP_INSTALLER_VERSION = "1.3.0";
export const DEFAULT_DESKTOP_INSTALLER_URL =
  "https://github.com/doutorizze-ux/siapai/releases/download/v1.3.0/Educa-IA-Setup-1.3.0.exe";
export const DEFAULT_DESKTOP_MAC_INSTALLER_URL =
  "https://github.com/doutorizze-ux/siapai/releases/download/v1.3.0/Educa-IA-1.3.0-Mac-AppleSilicon.zip";
export const DEFAULT_DESKTOP_MAC_INTEL_INSTALLER_URL =
  "https://github.com/doutorizze-ux/siapai/releases/download/v1.3.0/Educa-IA-1.3.0-Mac-Intel.zip";

export function normalizeOwnerName(value: string | null | undefined): string {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function normalizeDeviceSeed(value: string | null | undefined): string {
  return String(value || "").trim().slice(0, 128);
}

export type LicenseBindingEvaluation =
  | {
      allowed: true;
      patch: { boundSiapName?: string; boundDeviceSeed?: string };
    }
  | {
      allowed: false;
      error: "computador_divergente" | "titular_divergente";
      message: string;
    };

/**
 * Avalia a trava anti-compartilhamento em dupla camada:
 * 1) 1 computador por licença (boundDeviceSeed derivado do MachineGuid do Windows)
 * 2) 1 professor titular no SIAP (boundSiapName)
 */
export function evaluateLicenseBinding(input: {
  boundSiapName?: string | null;
  boundDeviceSeed?: string | null;
  incomingSiapName?: string | null;
  incomingDeviceSeed?: string | null;
}): LicenseBindingEvaluation {
  const existingSeed = normalizeDeviceSeed(input.boundDeviceSeed);
  const incomingSeed = normalizeDeviceSeed(input.incomingDeviceSeed);

  if (incomingSeed && existingSeed && existingSeed !== incomingSeed) {
    return {
      allowed: false,
      error: "computador_divergente",
      message:
        "Esta licença já está vinculada a outro computador. Cada licença permite uso em apenas 1 computador. Caso tenha trocado ou formatado seu PC, fale com o suporte do Educa-IA para liberar o acesso.",
    };
  }

  const existingOwner = normalizeOwnerName(input.boundSiapName);
  const incomingOwner = normalizeOwnerName(input.incomingSiapName);

  if (incomingOwner && existingOwner && existingOwner !== incomingOwner) {
    return {
      allowed: false,
      error: "titular_divergente",
      message:
        "Esta licença já está vinculada a outro professor titular no SIAP. O compartilhamento de acesso não é permitido.",
    };
  }

  const patch: { boundSiapName?: string; boundDeviceSeed?: string } = {};
  if (incomingSeed && !existingSeed) {
    patch.boundDeviceSeed = incomingSeed;
  }
  if (incomingOwner && !existingOwner && input.incomingSiapName) {
    patch.boundSiapName = input.incomingSiapName.trim().slice(0, 255);
  }

  return { allowed: true, patch };
}

export function deriveReleaseAssetUrl(installerUrl: string | null | undefined, filename: string): string | null {
  const raw = String(installerUrl || "").trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return null;
    const idx = parsed.pathname.lastIndexOf("/");
    if (idx < 0) return null;
    parsed.pathname = `${parsed.pathname.slice(0, idx + 1)}${encodeURIComponent(filename)}`;
    parsed.search = "";
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return null;
  }
}
