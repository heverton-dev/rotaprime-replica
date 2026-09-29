# -*- coding: utf-8 -*-
"""Testes reais do guarda G_MELHORIA_ROTA e do núcleo /app-melhoria (Lei 13: o portão prova que morde).

Executar: python -m unittest discover -s tests/gates -v
"""

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ_REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ_REPO / "scripts" / "melhoria"))
import nucleo as N  # noqa: E402

GATE = RAIZ_REPO / "gates" / "G_MELHORIA_ROTA.py"
_TEMPORARIOS: list = []


def tearDownModule() -> None:
    for t in _TEMPORARIOS:
        t.cleanup()

ROTA_TSX = """import { createFileRoute } from "@tanstack/react-router";
import { euro } from "@/lib/fmt";

export const Route = createFileRoute("/_authenticated/foo")({ component: Foo });

function Foo() {
  const total = euro(10);
  console.log("debug", total);
  return <div onClick={() => null}>{total}</div>;
}
"""

ACHADOS_OK = """# Relatório 01

> Rota: `foo` · Slug: `foo` · Commit: `{commit}` · Data: 2026-09-29

## Resumo

{resumo}

## Achados

### A-001 · Log de depuração em produção
- **Tipo:** Bug
- **Severidade:** Baixa
- **Onde:** `src/routes/_authenticated/foo.tsx:8`
- **Evidência:** `console.log("debug", total)`
- **O que é:** Log de depuração vaza valores financeiros no console do navegador em produção.
- **Plano de ação:**
  1. Remover o `console.log`.
  2. Verificar: grep por console.log na rota retorna vazio.

### A-002 · Clique em div sem semântica
- **Tipo:** Gap
- **Severidade:** Média
- **Onde:** `src/routes/_authenticated/foo.tsx:9`, `src/routes/`
- **O que é:** Elemento clicável não é focável por teclado nem anunciado por leitores de tela.
- **Plano de ação:**
  1. Trocar por `<button type="button">`.
  2. Verificar: navegação por Tab alcança o elemento.
"""

MELHORIAS_OK = """# Relatório 02

> Rota: `foo` · Slug: `foo` · Commit: `{commit}` · Data: 2026-09-29

## Resumo

{resumo}

## Propostas

### M-001 · Total com comparação mensal
- **Tipo:** Feature
- **Prioridade:** Alta
- **Esforço:** M
- **Ancoragem:** `src/routes/_authenticated/foo.tsx:7`, `src/lib/fmt.ts`
- **Relacionado:** A-001
- **Por que:** O total isolado não mostra tendência e obriga o gestor a exportar dados para comparar.
- **Valor agregado:** Decisão de custo mais rápida com variação mês a mês visível direto na tela.
- **Plano de ação:**
  - **Fase 1 — Dados:**
    - Criar consulta agregada por mês.
    - Aceite: consulta retorna 12 meses para o tenant de teste.
  - **Fase 2 — UI:**
    - Exibir delta percentual ao lado do total.
    - Aceite: teste de renderização mostra o delta formatado.
"""


class RepoFalso:
    def __init__(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        _TEMPORARIOS.append(self.tmp)
        self.raiz = Path(self.tmp.name)
        (self.raiz / "src/routes/_authenticated").mkdir(parents=True)
        (self.raiz / "src/lib").mkdir(parents=True)
        (self.raiz / "src/routes/_authenticated/foo.tsx").write_text(ROTA_TSX, encoding="utf-8")
        (self.raiz / "src/routes/_authenticated/route.tsx").write_text("export const Route = 1;\n", encoding="utf-8")
        (self.raiz / "src/lib/fmt.ts").write_text("export const euro = (n: any) => `${n} €`;\n", encoding="utf-8")
        (self.raiz / "tests").mkdir()
        (self.raiz / "tests/fmt.test.ts").write_text('import { euro } from "../src/lib/fmt.ts";\n', encoding="utf-8")
        res = N.resolver_rota("foo", self.raiz)
        self.ctx = N.coletar_contexto(res, raiz=self.raiz)
        self.pasta = self.raiz / N.DIR_MELHORIAS / "foo"
        self.pasta.mkdir(parents=True)
        (self.pasta / N.ARQ_CONTEXTO).write_text(json.dumps(self.ctx), encoding="utf-8")
        self.escrever(ACHADOS_OK, MELHORIAS_OK)

    def escrever(self, achados: str, melhorias: str, recalcular: bool = True) -> None:
        commit = self.ctx["commit"]
        for nome, tpl, tipo in ((N.ARQ_ACHADOS, achados, "achados"), (N.ARQ_MELHORIAS, melhorias, "melhorias")):
            vazio = f"{N.RESUMO_INICIO}\n{N.RESUMO_FIM}"
            texto = tpl.replace("{commit}", commit).replace("{resumo}", vazio)
            if recalcular:
                texto = N.aplicar_resumo(texto, N.renderizar_resumo(N.parse_itens(texto), tipo))
            (self.pasta / nome).write_text(texto, encoding="utf-8")

    def erros(self) -> list:
        return N.validar_pasta(self.pasta, self.raiz)

    def gate(self) -> int:
        return subprocess.run([sys.executable, str(GATE), str(self.raiz)], capture_output=True).returncode


class TestResolucao(unittest.TestCase):
    def test_slugs(self) -> None:
        self.assertEqual(N.slug_rota("/rotas/:id"), "rotas-id")
        self.assertEqual(N.slug_rota("rotas.$id"), "rotas-id")
        self.assertEqual(N.slug_rota("/rotas/"), "rotas")
        self.assertEqual(N.slug_rota("/"), "raiz")
        self.assertEqual(N.slug_rota("app/carga"), "app-carga")
        self.assertEqual(N.slug_rota("C:/Program Files/Git/rotas/$id"), "rotas-id")
        self.assertEqual(N.slug_rota("src/routes/_authenticated/custos.tsx"), "custos")

    def test_resolve_primario_layout_sinais_testes(self) -> None:
        r = RepoFalso()
        self.assertEqual(r.ctx["primarios"], ["src/routes/_authenticated/foo.tsx"])
        self.assertEqual(r.ctx["layouts"], ["src/routes/_authenticated/route.tsx"])
        info = r.ctx["arquivos"]["src/routes/_authenticated/foo.tsx"]
        self.assertEqual(info["sinais"]["console"], [8])
        self.assertEqual(info["sinais"]["clique_nao_semantico"], [9])
        self.assertFalse(info["opcoes_rota"]["errorComponent"])
        self.assertIn("src/lib/fmt.ts", r.ctx["arquivos"])
        self.assertEqual(r.ctx["testes_relacionados"], ["tests/fmt.test.ts"])

    def test_rota_inexistente_nao_resolve(self) -> None:
        r = RepoFalso()
        self.assertEqual(N.resolver_rota("nao-existe", r.raiz).primarios, [])


class TestGuardaAprova(unittest.TestCase):
    def test_relatorios_validos_passam(self) -> None:
        r = RepoFalso()
        self.assertEqual(r.erros(), [])
        self.assertEqual(r.gate(), 0)

    def test_sem_pastas_passa(self) -> None:
        with tempfile.TemporaryDirectory() as d:
            rc = subprocess.run([sys.executable, str(GATE), d], capture_output=True).returncode
            self.assertEqual(rc, 0)


class TestGuardaMorde(unittest.TestCase):
    def assertMorde(self, achados: str, melhorias: str, trecho_erro: str, recalcular: bool = True) -> None:
        r = RepoFalso()
        r.escrever(achados, melhorias, recalcular)
        erros = r.erros()
        self.assertTrue(any(trecho_erro in e for e in erros), f"esperado '{trecho_erro}' em {erros}")
        self.assertEqual(r.gate(), 1)

    def test_evidencia_inventada(self) -> None:
        self.assertMorde(ACHADOS_OK.replace('console.log("debug", total)', "fetch(segredo)"), MELHORIAS_OK, "não existe a ±3 linhas")

    def test_linha_fora_do_arquivo(self) -> None:
        self.assertMorde(ACHADOS_OK.replace("foo.tsx:9", "foo.tsx:900"), MELHORIAS_OK, "linha fora do arquivo")

    def test_caminho_inexistente(self) -> None:
        self.assertMorde(ACHADOS_OK.replace("`src/routes/`", "`src/fantasma/`"), MELHORIAS_OK, "caminho inexistente")

    def test_tipo_fora_do_dominio(self) -> None:
        self.assertMorde(ACHADOS_OK.replace("**Tipo:** Gap", "**Tipo:** Problema"), MELHORIAS_OK, "fora do domínio")

    def test_numeracao_com_buraco(self) -> None:
        self.assertMorde(ACHADOS_OK.replace("A-002", "A-003"), MELHORIAS_OK, "fora de sequência")

    def test_plano_sem_verificacao(self) -> None:
        self.assertMorde(ACHADOS_OK.replace("2. Verificar: grep", "2. Conferir grep"), MELHORIAS_OK, "passo de verificação")

    def test_placeholder(self) -> None:
        self.assertMorde(ACHADOS_OK.replace("Remover o", "<preencher> o"), MELHORIAS_OK, "placeholder")

    def test_resumo_desatualizado(self) -> None:
        self.assertMorde(ACHADOS_OK, MELHORIAS_OK, "RESUMO desatualizado", recalcular=False)

    def test_commit_divergente(self) -> None:
        r = RepoFalso()
        texto = (r.pasta / N.ARQ_ACHADOS).read_text(encoding="utf-8").replace(r.ctx["commit"], "deadbee")
        (r.pasta / N.ARQ_ACHADOS).write_text(texto, encoding="utf-8")
        self.assertTrue(any("Commit" in e for e in r.erros()))
        self.assertEqual(r.gate(), 1)

    def test_fase_unica(self) -> None:
        so_uma = MELHORIAS_OK.split("  - **Fase 2")[0]
        self.assertMorde(ACHADOS_OK, so_uma, "≥ 2 fases")

    def test_fase_sem_aceite(self) -> None:
        self.assertMorde(ACHADOS_OK, MELHORIAS_OK.replace("    - Aceite: teste de renderização", "    - Teste de renderização"), "sem critério binário")

    def test_relacionado_inexistente(self) -> None:
        self.assertMorde(ACHADOS_OK, MELHORIAS_OK.replace("Relacionado:** A-001", "Relacionado:** A-009"), "A-009 inexistente")

    def test_relatorio_ausente(self) -> None:
        r = RepoFalso()
        (r.pasta / N.ARQ_MELHORIAS).unlink()
        self.assertTrue(any("ausente" in e for e in r.erros()))
        self.assertEqual(r.gate(), 1)


if __name__ == "__main__":
    unittest.main()
