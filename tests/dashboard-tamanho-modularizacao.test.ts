import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("A-010: Limite de linhas e modularização da rota dashboard", () => {
  const caminhoDashboard = path.resolve(process.cwd(), "src/routes/_authenticated/dashboard.tsx");

  it("garante que o arquivo da rota dashboard.tsx tem no máximo 400 linhas", () => {
    assert.ok(fs.existsSync(caminhoDashboard), "Arquivo dashboard.tsx deve existir");
    const conteudo = fs.readFileSync(caminhoDashboard, "utf-8");
    const totalLinhas = conteudo.split(/\r?\n/).length;
    assert.ok(
      totalLinhas <= 400,
      `dashboard.tsx excedeu o limite de 400 linhas: possui ${totalLinhas} linhas`,
    );
  });

  it("garante a extração de hooks e componentes modulares para src/components/dashboard/", () => {
    const dirDashboard = path.resolve(process.cwd(), "src/components/dashboard");
    assert.ok(fs.existsSync(dirDashboard), "Diretório src/components/dashboard deve existir");

    const arquivosEsperados = [
      "usePainelDados.ts",
      "PainelSla.tsx",
      "PainelFinanceiro.tsx",
      "PainelListaRotas.tsx",
    ];

    for (const arq of arquivosEsperados) {
      const caminho = path.join(dirDashboard, arq);
      assert.ok(
        fs.existsSync(caminho),
        `Componente/hook ${arq} deve existir em src/components/dashboard/`,
      );
    }
  });

  it("garante que a rota dashboard.tsx consome os módulos extraídos", () => {
    const conteudo = fs.readFileSync(caminhoDashboard, "utf-8");
    assert.match(conteudo, /usePainelDados/, "dashboard.tsx deve consumir usePainelDados");
    assert.match(conteudo, /PainelSla/, "dashboard.tsx deve consumir PainelSla");
    assert.match(conteudo, /PainelFinanceiro/, "dashboard.tsx deve consumir PainelFinanceiro");
    assert.match(conteudo, /PainelListaRotas/, "dashboard.tsx deve consumir PainelListaRotas");
  });
});
