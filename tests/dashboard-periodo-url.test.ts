import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { normalizarPeriodoPainel, ehDataIsoValida, REGEX_DATA_ISO } from "../src/lib/painel";

const HOJE = "2026-09-29";

describe("A-009: Validação de formato das datas da URL (ehDataIsoValida)", () => {
  it("aceita apenas datas no formato YYYY-MM-DD", () => {
    assert.equal(ehDataIsoValida("2026-09-29"), true);
    assert.equal(ehDataIsoValida("2026-01-01"), true);
    assert.equal(ehDataIsoValida("2024-02-29"), true, "2024 é bissexto: 29/02 existe");
  });

  it("rejeita texto livre e formatos alternativos que chegariam crus ao .gte/.lte", () => {
    const invalidos = [
      "abc",
      "",
      "2026-9-1",
      "01-09-2026",
      "2026/09/29",
      "2026-09-29T00:00:00Z",
      "2026-09-29;drop",
      " 2026-09-29",
    ];
    for (const valor of invalidos) {
      assert.equal(
        ehDataIsoValida(valor),
        false,
        `"${valor}" não é uma data ISO válida e não pode seguir para a consulta`,
      );
    }
  });

  it("rejeita datas com formato correto mas inexistentes no calendário", () => {
    const inexistentes = ["2026-13-01", "2026-00-10", "2026-02-31", "2026-04-31", "2025-02-29"];
    for (const valor of inexistentes) {
      assert.equal(ehDataIsoValida(valor), false, `"${valor}" não existe no calendário`);
    }
  });

  it("não aceita datas fora do intervalo suportado pelo tipo date do Postgres", () => {
    // Uma data de 5 dígitos passaria num regex frouxo e truncaria na comparação textual do PostgREST.
    assert.equal(ehDataIsoValida("12026-09-29"), false);
    assert.equal(ehDataIsoValida("2026-09-290"), false);
  });

  it("expõe o mesmo regex usado pelo schema da rota", () => {
    assert.equal(REGEX_DATA_ISO.source, "^\\d{4}-\\d{2}-\\d{2}$");
  });
});

describe("A-009: Período padrão quando a URL traz datas inválidas (normalizarPeriodoPainel)", () => {
  it("usa hoje como padrão quando inicio e fim não vêm na URL", () => {
    assert.deepEqual(normalizarPeriodoPainel({}, HOJE), { inicio: HOJE, fim: HOJE });
    assert.deepEqual(normalizarPeriodoPainel({ inicio: undefined, fim: undefined }, HOJE), {
      inicio: HOJE,
      fim: HOJE,
    });
  });

  it("descarta datas inválidas e devolve o período padrão", () => {
    const invalidos = ["abc", "2026-13-01", "2026-02-31", "01-09-2026", "2026-9-1", ""];
    for (const valor of invalidos) {
      assert.deepEqual(
        normalizarPeriodoPainel({ inicio: valor, fim: valor }, HOJE),
        { inicio: HOJE, fim: HOJE },
        `?inicio=${valor}&fim=${valor} deve cair no período padrão, não em erro do PostgREST`,
      );
    }
  });

  it("descarta apenas a data inválida e preserva a válida", () => {
    assert.deepEqual(normalizarPeriodoPainel({ inicio: "abc", fim: "2026-10-20" }, HOJE), {
      inicio: HOJE,
      fim: "2026-10-20",
    });
    assert.deepEqual(normalizarPeriodoPainel({ inicio: "2026-09-10", fim: "xyz" }, HOJE), {
      inicio: "2026-09-10",
      fim: HOJE,
    });
  });

  it("preenche o limite ausente com hoje sem alterar a data informada", () => {
    assert.deepEqual(normalizarPeriodoPainel({ inicio: "2026-09-01" }, HOJE), {
      inicio: "2026-09-01",
      fim: HOJE,
    });
  });

  it("ordena o período ao completar um `fim` no passado com o padrão de hoje", () => {
    // Só vem `fim` no passado: o padrão de hoje entra como `inicio`, e a troca
    // evita um intervalo invertido (hoje..fim) que o PostgREST rejeitaria.
    assert.deepEqual(normalizarPeriodoPainel({ fim: "2026-08-01" }, HOJE), {
      inicio: "2026-08-01",
      fim: HOJE,
    });
  });

  it("preserva um período válido e bem ordenado", () => {
    assert.deepEqual(normalizarPeriodoPainel({ inicio: "2026-09-01", fim: "2026-09-20" }, HOJE), {
      inicio: "2026-09-01",
      fim: "2026-09-20",
    });
  });
});

describe("A-009: Intervalo invertido na URL (inicio > fim)", () => {
  it("troca as datas quando inicio é posterior a fim", () => {
    assert.deepEqual(
      normalizarPeriodoPainel({ inicio: "2026-09-20", fim: "2026-09-01" }, HOJE),
      { inicio: "2026-09-01", fim: "2026-09-20" },
      "período invertido deve ser corrigido, não gerar painel vazio sem explicação",
    );
  });

  it("troca as datas quando o fim inválido vira hoje e o inicio é futuro", () => {
    assert.deepEqual(normalizarPeriodoPainel({ inicio: "2026-10-05", fim: "abc" }, HOJE), {
      inicio: HOJE,
      fim: "2026-10-05",
    });
  });

  it("mantém o período quando inicio e fim são iguais", () => {
    assert.deepEqual(normalizarPeriodoPainel({ inicio: HOJE, fim: HOJE }, HOJE), {
      inicio: HOJE,
      fim: HOJE,
    });
  });

  it("nunca devolve um período invertido, qualquer que seja a entrada válida", () => {
    const pares = [
      ["2026-01-01", "2026-12-31"],
      ["2026-12-31", "2026-01-01"],
      ["2026-06-15", "2026-06-15"],
      ["2026-09-29", "2026-01-01"],
      ["2026-01-01", "2026-09-29"],
    ];
    for (const [inicio, fim] of pares) {
      const periodo = normalizarPeriodoPainel({ inicio, fim }, HOJE);
      assert.ok(
        periodo.inicio <= periodo.fim,
        `${inicio}..${fim} foi normalizado para ${periodo.inicio}..${periodo.fim} (invertido)`,
      );
    }
  });
});

describe("A-009: Schema da rota dashboard valida o formato antes de consultar", () => {
  const rotaArquivo = path.resolve(process.cwd(), "src/routes/_authenticated/dashboard.tsx");
  const conteudo = fs.readFileSync(rotaArquivo, "utf-8");

  it("não aceita mais inicio/fim como texto livre no search schema", () => {
    const schemaSolto = /inicio:\s*z\.string\(\)\.optional\(\)/;
    const fimSolto = /fim:\s*z\.string\(\)\.optional\(\)/;
    assert.equal(
      schemaSolto.test(conteudo),
      false,
      "inicio não pode seguir como z.string().optional() sem validação de formato",
    );
    assert.equal(
      fimSolto.test(conteudo),
      false,
      "fim não pode seguir como z.string().optional() sem validação de formato",
    );
  });

  it("aplica o regex de data no search schema e descarta o valor inválido", () => {
    assert.match(
      conteudo,
      /inicio:\s*z\s*\.\s*string\(\)\s*\.\s*regex\(\s*REGEX_DATA_ISO[\s\S]{0,200}?catch\(/,
      "inicio deve validar REGEX_DATA_ISO e degradar para o período padrão via .catch()",
    );
    assert.match(
      conteudo,
      /fim:\s*z\s*\.\s*string\(\)\s*\.\s*regex\(\s*REGEX_DATA_ISO[\s\S]{0,200}?catch\(/,
      "fim deve validar REGEX_DATA_ISO e degradar para o período padrão via .catch()",
    );
  });

  it("normaliza o período através do helper em vez do fallback cru da URL", () => {
    assert.match(
      conteudo,
      /normalizarPeriodoPainel\(/,
      "dashboard.tsx deve usar normalizarPeriodoPainel para aplicar padrão e trocar datas invertidas",
    );
    const fallbackCru = /inicio:\s*search\.inicio\s*\?\?\s*hoje/;
    assert.equal(
      fallbackCru.test(conteudo),
      false,
      "o fallback cru `search.inicio ?? hoje` não corrige datas inválidas nem o intervalo invertido",
    );
  });

  it("importa o helper e o regex do módulo de domínio do painel", () => {
    assert.match(
      conteudo,
      /import\s*\{[\s\S]*?normalizarPeriodoPainel[\s\S]*?\}\s*from\s*"@\/lib\/painel"/,
    );
    assert.match(conteudo, /REGEX_DATA_ISO/);
  });
});
