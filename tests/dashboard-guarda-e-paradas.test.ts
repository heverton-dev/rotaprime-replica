import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  destinoAcessoPainel,
  buscarParadasPorRotas,
  LIMITE_PAGINA_POSTGREST,
  type ParadaPainel,
} from "../src/lib/painel";
import type { SupabaseClient } from "@supabase/supabase-js";

describe("A-004: Guarda de papel no beforeLoad do painel (destinoAcessoPainel)", () => {
  const usuarioValido = { id: "usr-123" };

  it("redireciona para /auth quando não há usuário autenticado (sem sessão)", () => {
    const destinoNull = destinoAcessoPainel(null, [], null);
    assert.equal(destinoNull, "/auth");

    const destinoUndefined = destinoAcessoPainel(undefined, ["admin"], null);
    assert.equal(destinoUndefined, "/auth");
  });

  it("redireciona para /app (fail-closed) em caso de erro na consulta de permissões", () => {
    const erroLeitura = new Error("PostgREST timeout ao consultar user_roles");
    const destino = destinoAcessoPainel(usuarioValido, [], erroLeitura);
    assert.equal(destino, "/app", "deve ser fail-closed e redirecionar para /app em erro");

    // Mesmo se viesse com role no cache mas houve erro, deve proteger
    const destinoComRole = destinoAcessoPainel(usuarioValido, ["admin"], erroLeitura);
    assert.equal(destinoComRole, "/app");
  });

  it("redireciona para /app quando o usuário tem apenas papel de estafeta", () => {
    const destino = destinoAcessoPainel(usuarioValido, ["estafeta"], null);
    assert.equal(destino, "/app", "estafeta não pode acessar painel de gestão financeira");
  });

  it("redireciona para /app quando o usuário não possui papéis atribuídos", () => {
    const destino = destinoAcessoPainel(usuarioValido, [], null);
    assert.equal(destino, "/app");
  });

  it("permite acesso (retorna null) para papéis de gestão autorizados", () => {
    assert.equal(destinoAcessoPainel(usuarioValido, ["admin"], null), null);
    assert.equal(destinoAcessoPainel(usuarioValido, ["god"], null), null);
    assert.equal(destinoAcessoPainel(usuarioValido, ["super_admin"], null), null);
    assert.equal(destinoAcessoPainel(usuarioValido, ["colaborador"], null), null);
    assert.equal(destinoAcessoPainel(usuarioValido, ["estafeta", "admin"], null), null);
  });
});

describe("A-004: Busca particionada e paginada de paradas (buscarParadasPorRotas)", () => {
  it("devolve array vazio sem chamar cliente quando routeIds está vazio", async () => {
    let chamou = false;
    const clienteMock = {
      from() {
        chamou = true;
        throw new Error("Não deveria chamar cliente");
      },
    } as unknown as SupabaseClient;

    const res = await buscarParadasPorRotas(clienteMock, []);
    assert.deepEqual(res, []);
    assert.equal(chamou, false);
  });

  it("particiona em lotes de tamanho configurável (ex: 60) e passa os IDs corretos no .in()", async () => {
    const routeIds = Array.from({ length: 130 }, (_, i) => `r-${i + 1}`);
    const lotesRecebidos: string[][] = [];

    const clienteMock = {
      from(tabela: string) {
        assert.equal(tabela, "stops");
        const builder = {
          select: () => builder,
          in: (_coluna: string, ids: string[]) => {
            lotesRecebidos.push(ids);
            return builder;
          },
          order: () => builder,
          range: () => Promise.resolve({ data: [], error: null }),
        };
        return builder;
      },
    } as unknown as SupabaseClient;

    await buscarParadasPorRotas(clienteMock, routeIds, 60);

    assert.equal(lotesRecebidos.length, 3, "130 rotas com lote 60 devem gerar 3 consultas");
    assert.equal(lotesRecebidos[0].length, 60);
    assert.equal(lotesRecebidos[1].length, 60);
    assert.equal(lotesRecebidos[2].length, 10);
    assert.equal(lotesRecebidos[0][0], "r-1");
    assert.equal(lotesRecebidos[2][9], "r-130");
  });

  it("pagina paradas dentro de cada lote quando ultrapassa 1000 paradas (ex: 1500 paradas)", async () => {
    const routeIds = ["r-1"];
    const totalParadas = LIMITE_PAGINA_POSTGREST + 500; // 1500
    const paradasFalsas: ParadaPainel[] = Array.from({ length: totalParadas }, (_, i) => ({
      id: `p-${i}`,
      route_id: "r-1",
      ordem: i + 1,
      cliente: `Cliente ${i}`,
      morada: `Rua ${i}`,
      estado: "concluida",
    }));

    const chamadasRange: Array<{ de: number; fim: number }> = [];

    const clienteMock = {
      from() {
        const builder = {
          select: () => builder,
          in: () => builder,
          order: () => builder,
          range: (de: number, fim: number) => {
            chamadasRange.push({ de, fim });
            const chunk = paradasFalsas.slice(de, fim + 1);
            return Promise.resolve({ data: chunk, error: null });
          },
        };
        return builder;
      },
    } as unknown as SupabaseClient;

    const resultado = await buscarParadasPorRotas(clienteMock, routeIds, 60);

    assert.equal(resultado.length, totalParadas);
    assert.equal(chamadasRange.length, 2, "deve fazer exatamente 2 páginas: 0..999 e 1000..1999");
    assert.equal(chamadasRange[0].de, 0);
    assert.equal(chamadasRange[0].fim, 999);
    assert.equal(chamadasRange[1].de, 1000);
    assert.equal(chamadasRange[1].fim, 1999);
    assert.equal(resultado[0].id, "p-0");
    assert.equal(resultado[totalParadas - 1].id, `p-${totalParadas - 1}`);
  });

  it("propaga exceção se o PostgREST falhar durante a busca de paradas", async () => {
    const clienteMock = {
      from() {
        const builder = {
          select: () => builder,
          in: () => builder,
          order: () => builder,
          range: () =>
            Promise.resolve({ data: null, error: { message: "Erro de rede no PostgREST" } }),
        };
        return builder;
      },
    } as unknown as SupabaseClient;

    await assert.rejects(
      async () => {
        await buscarParadasPorRotas(clienteMock, ["r-1"], 60);
      },
      (err: { message: string }) => {
        assert.match(err.message, /Erro de rede no PostgREST/);
        return true;
      },
    );
  });
});
