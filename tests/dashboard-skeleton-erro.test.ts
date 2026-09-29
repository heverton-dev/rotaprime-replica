import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { calcularEstaCarregandoPainel, type EstadoConsultasPainel } from "../src/lib/painel";

describe("A-007: Resiliência de KPIs e Skeletons a Falhas de Consultas (calcularEstaCarregandoPainel)", () => {
  it("não mantém o painel em skeleton quando rotas falha (rotas.isError = true)", () => {
    // Simula cenário do achado:
    // rotas falhou no servidor (isPending: false, isError: true, data: undefined)
    // paradas nunca foi habilitada (enabled: !!rotas.data -> false), logo no react-query:
    // paradas.isPending é true, mas paradas.isLoading é false
    const estadoComErroEmRotas: EstadoConsultasPainel = {
      rotas: { isPending: false, isError: true, data: undefined },
      paradas: { isPending: true, isLoading: false, isError: false },
      veiculos: { isPending: false, isError: false },
      perfis: { isPending: false, isError: false },
      custos: { isPending: false, isError: false },
    };

    const carregando = calcularEstaCarregandoPainel(estadoComErroEmRotas);
    assert.equal(
      carregando,
      false,
      "Quando rotas falha, o skeleton deve sumir para não mascarar o erro com loading infinito",
    );
  });

  it("mantém estaCarregando = true enquanto rotas estiver ativamente em carregamento", () => {
    const estadoRotasCarregando: EstadoConsultasPainel = {
      rotas: { isPending: true, isError: false, data: undefined },
      paradas: { isPending: true, isLoading: false, isError: false },
      veiculos: { isPending: false, isError: false },
      perfis: { isPending: false, isError: false },
      custos: { isPending: false, isError: false },
    };

    const carregando = calcularEstaCarregandoPainel(estadoRotasCarregando);
    assert.equal(carregando, true, "Deve exibir skeleton durante a busca inicial de rotas");
  });

  it("mantém estaCarregando = true quando rotas terminou mas paradas está ativamente buscando dados", () => {
    const estadoParadasCarregando: EstadoConsultasPainel = {
      rotas: { isPending: false, isError: false, data: [{ id: "r1" }] },
      paradas: { isPending: true, isLoading: true, isError: false },
      veiculos: { isPending: false, isError: false },
      perfis: { isPending: false, isError: false },
      custos: { isPending: false, isError: false },
    };

    const carregando = calcularEstaCarregandoPainel(estadoParadasCarregando);
    assert.equal(carregando, true, "Deve exibir skeleton enquanto paradas estiver em fetch ativo");
  });

  it("libera skeleton (estaCarregando = false) quando todas as consultas concluíram", () => {
    const estadoSucesso: EstadoConsultasPainel = {
      rotas: { isPending: false, isError: false, data: [{ id: "r1" }] },
      paradas: { isPending: false, isLoading: false, isError: false },
      veiculos: { isPending: false, isError: false },
      perfis: { isPending: false, isError: false },
      custos: { isPending: false, isError: false },
    };

    const carregando = calcularEstaCarregandoPainel(estadoSucesso);
    assert.equal(carregando, false, "Deve exibir KPIs após carregamento de todas as consultas");
  });

  it("mantém estaCarregando = true se consultas independentes (veiculos, perfis ou custos) ainda estiverem pendentes", () => {
    const estadoCustosPendentes: EstadoConsultasPainel = {
      rotas: { isPending: false, isError: false, data: [{ id: "r1" }] },
      paradas: { isPending: false, isLoading: false, isError: false },
      veiculos: { isPending: false, isError: false },
      perfis: { isPending: false, isError: false },
      custos: { isPending: true, isError: false },
    };

    assert.equal(calcularEstaCarregandoPainel(estadoCustosPendentes), true);
  });

  it("garante que dashboard.tsx não usa paradas.isPending cegamente sem ignorar erro de rotas", () => {
    const rotaArquivo = path.resolve(process.cwd(), "src/routes/_authenticated/dashboard.tsx");
    const conteudo = fs.readFileSync(rotaArquivo, "utf-8");

    // Proíbe a construção antiga que causava o skeleton eterno
    const construcaoAntiga = /const\s+estaCarregando\s*=\s*[\s\S]*?paradas\.isPending/m;
    assert.equal(
      construcaoAntiga.test(conteudo),
      false,
      "dashboard.tsx não deve usar paradas.isPending diretamente sem tratar desabilitação / erro de rotas",
    );
  });
});
