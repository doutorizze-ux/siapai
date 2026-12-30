import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const homePath = join(process.cwd(), "client", "src", "pages", "Home.tsx");

describe("chamada de conversão Educa-IA na página pública", () => {
  it("apresenta o Educa-IA Desktop e os pontos de contratação sem modo desenvolvedor", () => {
    const home = readFileSync(homePath, "utf8");

    expect(home).toContain("Educa-IA");
    expect(home).toContain("Assinar acesso");
    expect(home).toContain("/baixar");
    expect(home).toContain("/baixar-mac");
    expect(home).toContain("/checkout");
    expect(home).toContain("educaia-logo.png");
    expect(home).not.toContain("carregue no Chrome/Edge em modo desenvolvedor");
  });
});
