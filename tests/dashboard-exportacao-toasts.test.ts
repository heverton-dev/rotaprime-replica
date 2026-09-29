import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const CAMINHO_DASHBOARD = "src/routes/_authenticated/dashboard.tsx";
const CAMINHO_BOTAO = "src/shared/ui/BotaoExportarPdf.tsx";

function corpoExportarPdf(): string {
  const fonte = readFileSync(CAMINHO_DASHBOARD, "utf8");
  const inicio = fonte.indexOf("const exportarPdf = async () => {");
  assert.notEqual(inicio, -1, "dashboard.tsx deve definir exportarPdf");
  const fim = fonte.indexOf("return (", inicio);
  assert.notEqual(fim, -1, "não foi possível delimitar o fim de exportarPdf");
  return fonte.slice(inicio, fim);
}

describe("A-005: falha na exportação mostra um único toast de erro", () => {
  it("o painel não mostra toast.error nem relança o erro em exportarPdf", () => {
    const corpo = corpoExportarPdf();
    assert.ok(
      !corpo.includes("toast.error"),
      "exportarPdf do painel não deve chamar toast.error: o tratamento é do BotaoExportarPdf",
    );
    assert.ok(
      !corpo.includes("throw "),
      "exportarPdf do painel não deve relançar o erro: causaria o segundo toast no BotaoExportarPdf",
    );
  });

  it("BotaoExportarPdf captura o erro e mostra exatamente um toast sem relançar", () => {
    const fonte = readFileSync(CAMINHO_BOTAO, "utf8");
    const chamadas = fonte.match(/toast\.error\(/g) ?? [];
    assert.equal(chamadas.length, 1, "BotaoExportarPdf deve chamar toast.error exatamente uma vez");
    assert.ok(
      !fonte.includes("throw err"),
      "BotaoExportarPdf não deve relançar o erro após exibir o toast",
    );
  });

  it("a mensagem 'Falha ao exportar PDF' só existe no BotaoExportarPdf", () => {
    const painel = readFileSync(CAMINHO_DASHBOARD, "utf8");
    const botao = readFileSync(CAMINHO_BOTAO, "utf8");
    const noPainel = painel.match(/Falha ao exportar PDF/g)?.length ?? 0;
    const noBotao = botao.match(/Falha ao exportar PDF/g)?.length ?? 0;
    assert.equal(noPainel, 0, "o painel não deve duplicar a mensagem de erro");
    assert.equal(noBotao, 1, "o botão mantém a mensagem única de erro");
  });
});
