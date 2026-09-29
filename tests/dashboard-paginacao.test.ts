import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Paginacao } from "../src/shared/ui/Paginacao";
import type { Paginacao as EstadoPaginacao } from "../src/shared/hooks/usePaginacao";

function estadoExemplo(total: number): EstadoPaginacao {
  const tamanho = 10;
  const totalPaginas = Math.max(1, Math.ceil(total / tamanho));
  const inicio = 0;
  const fim = Math.min(inicio + tamanho, total);
  return {
    pagina: 1,
    tamanho,
    total,
    totalPaginas,
    inicio,
    fim,
    visiveis: [],
    irPara: () => {},
    anterior: () => {},
    seguinte: () => {},
    definirTamanho: () => {},
    reiniciar: () => {},
  };
}

describe("A-002: barra de paginação das rotas do dashboard", () => {
  it("renderiza '1–10 de 11' quando recebe a prop estado", () => {
    const html = renderToStaticMarkup(
      createElement(Paginacao, { estado: estadoExemplo(11) }),
    );
    assert.ok(html.includes("1–10 de 11"), `HTML não contém o intervalo: ${html.slice(0, 200)}`);
  });

  it("retorna null quando o estado vem sob a prop errada paginacao=", () => {
    const html = renderToStaticMarkup(
      createElement(Paginacao, { paginacao: estadoExemplo(11) } as never),
    );
    assert.equal(html, "");
  });

  it("dashboard.tsx passa estado={paginacaoRotas} ao Paginacao", () => {
    const fonte = readFileSync("src/routes/_authenticated/dashboard.tsx", "utf8");
    assert.ok(
      fonte.includes("<Paginacao estado={paginacaoRotas} />"),
      "dashboard.tsx deve renderizar <Paginacao estado={paginacaoRotas} />",
    );
    assert.ok(
      !fonte.includes("<Paginacao paginacao={paginacaoRotas} />"),
      "dashboard.tsx não deve mais usar a prop inexistente paginacao=",
    );
  });
});
