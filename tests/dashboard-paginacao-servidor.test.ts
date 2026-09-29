import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buscarTodasPaginas, LIMITE_PAGINA_POSTGREST } from "../src/lib/painel";
import type { RotaPainel } from "../src/lib/painel";

function fatiar(total: number, de: number, limite: number): RotaPainel[] {
  const linhas: RotaPainel[] = [];
  const fim = Math.min(de + limite, total);
  for (let i = de; i < fim; i++) {
    linhas.push({
      id: `rota-${i}`,
      nome: `Rota ${i}`,
      data: "2026-01-01",
      estado: "concluida",
      valor_por_parada: 10,
    });
  }
  return linhas;
}

/** Falsifica o builder do PostgREST, respeitando o intervalo pedido em range(). */
function criarSupabaseFalso(total: number) {
  const cliente = {
    from(_tabela: string) {
      const builder = {
        select: () => builder,
        gte: () => builder,
        lte: () => builder,
        neq: () => builder,
        order: () => builder,
        range: (inicio: number, fim: number) =>
          Promise.resolve({ data: fatiar(total, inicio, fim - inicio + 1), error: null }),
      };
      return builder;
    },
  };
  return cliente;
}

describe("A-003: paginação no servidor de rotas e despesas", () => {
  it("agrega 1000 + 500 linhas devolvidas pelo PostgREST", async () => {
    const total = LIMITE_PAGINA_POSTGREST + 500;
    const cliente = criarSupabaseFalso(total);

    const todas = await buscarTodasPaginas<RotaPainel>((de, limite) =>
      cliente.from("delivery_routes").select().order().range(de, de + limite - 1),
    );

    assert.equal(todas.length, total, `esperava ${total} linhas, obteve ${todas.length}`);
    assert.equal(todas[0]?.id, "rota-0");
    assert.equal(todas[total - 1]?.id, `rota-${total - 1}`);
  });

  it("faz exatamente duas consultas e para quando a página vem incompleta", async () => {
    const total = LIMITE_PAGINA_POSTGREST + 500;
    const cliente = criarSupabaseFalso(total);
    const consultas: Array<{ de: number; limite: number }> = [];

    await buscarTodasPaginas<RotaPainel>((de, limite) => {
      consultas.push({ de, limite });
      return cliente.from("delivery_routes").select().order().range(de, de + limite - 1);
    });

    assert.equal(consultas.length, 2, "duas páginas esperadas: 1000 + 500");
    assert.deepEqual(consultas[0], { de: 0, limite: LIMITE_PAGINA_POSTGREST });
    assert.deepEqual(consultas[1], { de: LIMITE_PAGINA_POSTGREST, limite: LIMITE_PAGINA_POSTGREST });
  });

  it("não faz consulta extra quando o total cabe numa página", async () => {
    const cliente = criarSupabaseFalso(12);
    let consultas = 0;

    const todas = await buscarTodasPaginas<RotaPainel>((de, limite) => {
      consultas += 1;
      return cliente.from("delivery_routes").select().order().range(de, de + limite - 1);
    });

    assert.equal(todas.length, 12);
    assert.equal(consultas, 1, "uma única consulta quando cabe no limite");
  });

  it("propaga o erro do PostgREST sem repetir a consulta", async () => {
    let chamadas = 0;
    const erro = { message: "limite excedido" };

    // A convenção do projeto é relançar o erro cru do PostgREST, não um Error.
    await assert.rejects(
      () =>
        buscarTodasPaginas<RotaPainel>(() => {
          chamadas += 1;
          return Promise.resolve({ data: null, error: erro });
        }),
      (lancado: unknown) => lancado === erro,
    );
    assert.equal(chamadas, 1, "não deve repetir a consulta depois de um erro");
  });

  it("dashboard.tsx pagina rotas e despesas com buscarTodasPaginas", () => {
    const fonte = readFileSync("src/routes/_authenticated/dashboard.tsx", "utf8");

    const inicioRotas = fonte.indexOf('queryKey: ["rotas-painel"');
    const blocoRotas = fonte.slice(inicioRotas, fonte.indexOf('queryKey: ["paradas-painel"'));
    assert.ok(inicioRotas >= 0 && blocoRotas.length > 0, "consulta de rotas não encontrada");
    assert.ok(
      blocoRotas.includes("buscarTodasPaginas"),
      "consulta de rotas deve usar buscarTodasPaginas",
    );
    assert.ok(
      blocoRotas.includes(".range(de, de + limite - 1)"),
      "consulta de rotas deve paginar com .range(de, de + limite - 1)",
    );

    const inicioCustos = fonte.indexOf('queryKey: ["custos-painel"');
    const blocoCustos = fonte.slice(inicioCustos, inicioCustos + 800);
    assert.ok(inicioCustos >= 0 && blocoCustos.length > 0, "consulta de custos não encontrada");
    assert.ok(
      blocoCustos.includes("buscarTodasPaginas"),
      "consulta de despesas deve usar buscarTodasPaginas",
    );
    assert.ok(
      blocoCustos.includes(".range(de, de + limite - 1)"),
      "consulta de despesas deve paginar com .range(de, de + limite - 1)",
    );
  });
});
