import { describe, expect, it } from "vitest";
import { deriveReleaseAssetUrl, evaluateLicenseBinding } from "./licenseBinding";

describe("evaluateLicenseBinding (trava 1 computador + 1 titular)", () => {
  it("vincula o computador no primeiro login mesmo antes de abrir o SIAP", () => {
    const res = evaluateLicenseBinding({
      boundDeviceSeed: null,
      boundSiapName: null,
      incomingDeviceSeed: "pc-seed-001",
      incomingSiapName: "",
    });
    expect(res).toEqual({
      allowed: true,
      patch: { boundDeviceSeed: "pc-seed-001" },
    });
  });

  it("bloqueia um segundo computador diferente imediatamente", () => {
    const res = evaluateLicenseBinding({
      boundDeviceSeed: "pc-seed-001",
      boundSiapName: "MARIA DA SILVA",
      incomingDeviceSeed: "pc-seed-002",
      incomingSiapName: "MARIA DA SILVA",
    });
    expect(res.allowed).toBe(false);
    if (!res.allowed) {
      expect(res.error).toBe("computador_divergente");
    }
  });

  it("bloqueia outro professor no mesmo computador", () => {
    const res = evaluateLicenseBinding({
      boundDeviceSeed: "pc-seed-001",
      boundSiapName: "MARIA DA SILVA",
      incomingDeviceSeed: "pc-seed-001",
      incomingSiapName: "JOAO PEREIRA",
    });
    expect(res.allowed).toBe(false);
    if (!res.allowed) {
      expect(res.error).toBe("titular_divergente");
    }
  });

  it("permite o mesmo computador e mesmo professor (ignorando acentos e maiúsculas)", () => {
    const res = evaluateLicenseBinding({
      boundDeviceSeed: "pc-seed-001",
      boundSiapName: "João da Silva",
      incomingDeviceSeed: "pc-seed-001",
      incomingSiapName: "JOAO   DA SILVA",
    });
    expect(res).toEqual({ allowed: true, patch: {} });
  });
});

describe("deriveReleaseAssetUrl", () => {
  it("deriva latest.yml a partir da URL da GitHub Release do instalador", () => {
    const url = deriveReleaseAssetUrl(
      "https://github.com/doutorizze-ux/siapai/releases/download/v1.3.0/Educa-IA-Setup-1.3.0.exe",
      "latest.yml"
    );
    expect(url).toBe("https://github.com/doutorizze-ux/siapai/releases/download/v1.3.0/latest.yml");
  });

  it("rejeita URLs que não sejam HTTPS", () => {
    expect(deriveReleaseAssetUrl("http://example.com/app.exe", "latest.yml")).toBeNull();
  });
});
