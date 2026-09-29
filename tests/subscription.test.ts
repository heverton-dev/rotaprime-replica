import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PLANOS_CONFIG, type TipoPlano } from "../src/lib/subscription.js";

describe("TICKET-SAAS: Gestão de Planos, Limites de Estafetas e Precificação", () => {
  it("garante configuração padrão e limites estruturais para Starter, Pro e Enterprise", () => {
    assert.equal(PLANOS_CONFIG.starter.maxEstafetasPadrao, 5);
    assert.equal(PLANOS_CONFIG.starter.valorBase, 49.0);
    assert.equal(PLANOS_CONFIG.starter.valorPorEstafeta, 15.0);
    assert.equal(PLANOS_CONFIG.starter.podeLiveDispatch, false);
    assert.equal(PLANOS_CONFIG.starter.podeFechoFinanceiro, false);
    assert.equal(PLANOS_CONFIG.starter.podeExportarPdf, false);

    assert.equal(PLANOS_CONFIG.pro.maxEstafetasPadrao, 25);
    assert.equal(PLANOS_CONFIG.pro.valorBase, 99.0);
    assert.equal(PLANOS_CONFIG.pro.valorPorEstafeta, 12.0);
    assert.equal(PLANOS_CONFIG.pro.podeLiveDispatch, true);
    assert.equal(PLANOS_CONFIG.pro.podeFechoFinanceiro, true);
    assert.equal(PLANOS_CONFIG.pro.podeExportarPdf, true);

    assert.equal(PLANOS_CONFIG.enterprise.maxEstafetasPadrao, 999);
    assert.equal(PLANOS_CONFIG.enterprise.valorBase, 249.0);
  });

  it("calcula fatura mensal estimada proporcional aos estafetas ativos", () => {
    const calcularFatura = (plano: TipoPlano, totalEstafetas: number) => {
      const conf = PLANOS_CONFIG[plano];
      return conf.valorBase + totalEstafetas * conf.valorPorEstafeta;
    };

    // Starter com 3 estafetas: 49 + (3 * 15) = 94
    assert.equal(calcularFatura("starter", 3), 94.0);

    // Pro com 15 estafetas: 99 + (15 * 12) = 279
    assert.equal(calcularFatura("pro", 15), 279.0);

    // Enterprise com 50 estafetas: 249 + (50 * 9) = 699
    assert.equal(calcularFatura("enterprise", 50), 699.0);
  });

  it("identifica corretamente se o limite de vagas da frota foi atingido", () => {
    const isLimiteAtingido = (total: number, max: number) => total >= max;

    assert.equal(isLimiteAtingido(4, 5), false);
    assert.equal(isLimiteAtingido(5, 5), true);
    assert.equal(isLimiteAtingido(6, 5), true);

    assert.equal(isLimiteAtingido(24, 25), false);
    assert.equal(isLimiteAtingido(25, 25), true);
  });

  it("restringe recursos exclusivos do Plano Pro e Enterprise no Plano Starter", () => {
    const recursosPermitidos = (plano: TipoPlano) => {
      const c = PLANOS_CONFIG[plano];
      return {
        dispatch: c.podeLiveDispatch,
        fecho: c.podeFechoFinanceiro,
        pdf: c.podeExportarPdf,
      };
    };

    const starterRecursos = recursosPermitidos("starter");
    assert.equal(starterRecursos.dispatch, false);
    assert.equal(starterRecursos.fecho, false);
    assert.equal(starterRecursos.pdf, false);

    const proRecursos = recursosPermitidos("pro");
    assert.equal(proRecursos.dispatch, true);
    assert.equal(proRecursos.fecho, true);
    assert.equal(proRecursos.pdf, true);
  });
});
