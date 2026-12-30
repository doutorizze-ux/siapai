import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { validateDesktopVaultPayload } from "./db.desktopUpdates";

describe("validateDesktopVaultPayload", () => {
  const validBin = Buffer.concat([Buffer.from("EDUCAIA1", "ascii"), crypto.randomBytes(128)]);
  const validSha = crypto.createHash("sha256").update(validBin).digest("hex");
  const validSig = crypto.randomBytes(64).toString("base64");

  it("aceita um par válido de vault.bin + vault-manifest.json", () => {
    const manifestJson = JSON.stringify({
      version: "1.3.1",
      sha256: validSha,
      signature: validSig,
    });
    const res = validateDesktopVaultPayload({
      manifestJson,
      vaultBase64: validBin.toString("base64"),
    });
    expect(res.manifest.version).toBe("1.3.1");
    expect(res.sha256).toBe(validSha);
    expect(res.vaultBuffer.length).toBe(validBin.length);
  });

  it("rejeita quando SHA-256 do vault.bin não bate com o manifesto", () => {
    const manifestJson = JSON.stringify({
      version: "1.3.1",
      sha256: "0".repeat(64),
      signature: validSig,
    });
    expect(() =>
      validateDesktopVaultPayload({
        manifestJson,
        vaultBase64: validBin.toString("base64"),
      })
    ).toThrow(/SHA-256 diferente/i);
  });

  it("rejeita arquivos que não começam com o cabeçalho EDUCAIA1", () => {
    const badBin = Buffer.concat([Buffer.from("INVALID!", "ascii"), crypto.randomBytes(128)]);
    const badSha = crypto.createHash("sha256").update(badBin).digest("hex");
    const manifestJson = JSON.stringify({
      version: "1.3.1",
      sha256: badSha,
      signature: validSig,
    });
    expect(() =>
      validateDesktopVaultPayload({
        manifestJson,
        vaultBase64: badBin.toString("base64"),
      })
    ).toThrow(/EDUCAIA1/i);
  });

  it("rejeita versão fora do padrão semver", () => {
    const manifestJson = JSON.stringify({
      version: "versao-nova",
      sha256: validSha,
      signature: validSig,
    });
    expect(() =>
      validateDesktopVaultPayload({
        manifestJson,
        vaultBase64: validBin.toString("base64"),
      })
    ).toThrow(/Versão inválida/i);
  });
});
