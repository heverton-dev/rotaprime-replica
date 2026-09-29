# -*- coding: utf-8 -*-
"""Testes reais do pipeline em fases do /app-melhoria (Fase 0..03) — Lei 13: o portão prova que morde.

Cada teste monta um repositório git temporário, roda a CLI de verdade e o guarda como subprocesso.
Executar: python -m unittest discover -s tests/gates -v
"""

import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ_REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ_REPO / "scripts" / "melhoria"))
import ciclo as C  # noqa: E402
import nucleo as N  # noqa: E402

ROTA_TSX = """import { createFileRoute } from "@tanstack/react-router";
import { euro } from "@/lib/fmt";

export const Route = createFileRoute("/_authenticated/foo")({ component: Foo });

function Foo() {
  const total = euro(10);
  console.log("debug", total);
  return <div onClick={() => null}>{total}</div>;
}
"""

ACHADOS = """
### A-001 · Log de depuração em produção
- **Tipo:** Bug
- **Severidade:** Alta
- **Onde:** `src/routes/_authenticated/foo.tsx:8`
- **Evidência:** `console.log("debug", total)`
- **O que é:** Log de depuração vaza valores financeiros no console do navegador em produção.
- **Plano de ação:**
  1. Remover o `console.log`.
  2. Verificar: grep por console.log na rota retorna vazio.
"""

ACHADOS_BAIXA = """
### A-001 · Clique em div sem semântica
- **Tipo:** Gap
- **Severidade:** Baixa
- **Onde:** `src/routes/_authenticated/foo.tsx:9`
- **O que é:** Elemento clicável não é focável por teclado nem anunciado por leitores de tela.
- **Plano de ação:**
  1. Trocar por `<button type="button">`.
  2. Verificar: navegação por Tab alcança o elemento.
"""

MELHORIAS = """
### M-001 · Total com comparação mensal
- **Tipo:** Feature
- **Prioridade:** Alta
- **Esforço:** M
- **Ancoragem:** `src/routes/_authenticated/foo.tsx:7`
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

### M-002 · API pública do painel
- **Tipo:** Expansão
- **Prioridade:** Média
- **Esforço:** G
- **Ancoragem:** `src/lib/fmt.ts`
- **Por que:** Os números só existem no browser e integrações externas não conseguem consultá-los.
- **Valor agregado:** Relatórios automáticos por webhook e agentes MCP sem acesso à interface.
- **Plano de ação:**
  - **Fase 1 — Endpoint:**
    - Expor endpoint REST documentado.
    - Aceite: chamada autenticada retorna os mesmos números da UI.
  - **Fase 2 — Eventos:**
    - Disparar webhook no alerta.
    - Aceite: webhook registado recebe o evento em teste.
"""

HANDOFF_FIX = """# Handoff A-001
- **Status:** fixed
- **Files:** `src/routes/_authenticated/foo.tsx`
- **Test:** `tests/foo.test.ts`
- **Verify:** node --test tests/foo.test.ts -> exit 0 after fix, exit 1 before
"""

HANDOFF_IMPL = """# Handoff M-001
- **Status:** implemented
- **Files:** `src/lib/fmt.ts`
- **Test:** `tests/foo.test.ts`
- **Verify:** Fase 1 Aceite -> 12 meses; Fase 2 Aceite -> delta renderizado
"""

VALOR = ("Log financeiro removido do console (A-001) e comparação mensal entregue (M-001), "
         "o gestor passa a ver tendência sem exportar dados e sem vazar valores.")


def _env_limpo() -> dict:
    """Sem GIT_* herdados: dentro de um hook (ex.: commit por pathspec) o git exporta GIT_INDEX_FILE,
    e o repositório temporário passaria a usar o índice do repositório real."""
    return {k: v for k, v in os.environ.items() if not k.startswith("GIT_")} | {"PYTHONIOENCODING": "utf-8"}


class Repo:
    """Repositório git temporário com a rota foo e a CLI real apontada para ele."""

    def __init__(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.raiz = Path(self.tmp.name)
        for d in ("src/routes/_authenticated", "src/lib", "tests", "scripts", "gates"):
            (self.raiz / d).mkdir(parents=True)
        shutil.copytree(RAIZ_REPO / "scripts" / "melhoria", self.raiz / "scripts" / "melhoria",
                        ignore=shutil.ignore_patterns("__pycache__"))
        shutil.copy(RAIZ_REPO / "gates" / "G_MELHORIA_ROTA.py", self.raiz / "gates")
        self.escrever("src/routes/_authenticated/foo.tsx", ROTA_TSX)
        self.escrever("src/routes/_authenticated/route.tsx", "export const Route = 1;\n")
        self.escrever("src/lib/fmt.ts", "export const euro = (n: number) => `${n} €`;\n")
        self.escrever("tests/fmt.test.ts", 'import { euro } from "../src/lib/fmt.ts";\n')
        for args in (["init", "-q", "-b", "main"], ["config", "user.email", "t@t"], ["config", "user.name", "t"]):
            self.git(*args)
        self.commit("base")
        self.slug = "foo"
        self.pasta = self.raiz / "docs/melhorias/foo"

    def fechar(self) -> None:
        self.tmp.cleanup()

    def escrever(self, rel: str, texto: str) -> None:
        p = self.raiz / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(texto, encoding="utf-8")

    def git(self, *args: str) -> None:
        subprocess.run(["git", *args], cwd=self.raiz, capture_output=True, check=True, env=_env_limpo())

    def commit(self, msg: str) -> None:
        self.git("add", "-A")
        self.git("commit", "-q", "--no-verify", "-m", msg)

    def cli(self, *args: str) -> subprocess.CompletedProcess:
        env = _env_limpo()
        return subprocess.run([sys.executable, str(self.raiz / "scripts/melhoria/app_melhoria.py"), *args],
                              cwd=self.raiz, capture_output=True, text=True, encoding="utf-8", env=env)

    def gate(self) -> int:
        return subprocess.run([sys.executable, str(self.raiz / "gates/G_MELHORIA_ROTA.py"), str(self.raiz)],
                              capture_output=True, env=_env_limpo()).returncode

    def erros(self) -> list:
        return C.validar_pipeline(self.pasta, self.raiz)

    def preencher(self, rel: str, bloco: str, marca: str) -> None:
        arq = self.pasta / rel
        texto = arq.read_text(encoding="utf-8")
        arq.write_text(texto[: texto.index(marca)] + bloco.lstrip("\n"), encoding="utf-8")

    # --- etapas do fluxo ------------------------------------------------------
    def fase0(self) -> None:
        assert self.cli("init", "foo").returncode == 0

    def ciclo01_auditado(self, achados: str = ACHADOS) -> None:
        self.fase0()
        assert self.cli("ciclo", "foo").returncode == 0
        self.preencher("correcao-foo-01/RELATORIO-01-ACHADOS.md", achados, "### A-001 · <preencher>")
        assert self.cli("resumo", "foo").returncode == 0

    def ciclo01_corrigido(self) -> None:
        self.ciclo01_auditado()
        assert self.cli("plano", "foo", "--ciclo", "01").returncode == 0
        assert self.cli("aprovar", "foo", "--ciclo", "01", "--confirmo", "foo").returncode == 0
        self.escrever("src/routes/_authenticated/foo.tsx", ROTA_TSX.replace('  console.log("debug", total);\n', ""))
        self.escrever("tests/foo.test.ts", "// red-green test\n")
        self.escrever("docs/melhorias/foo/correcao-foo-01/handoff/A-001.md", HANDOFF_FIX)
        self.commit("fix A-001")
        assert self.cli("registrar", "foo", "--ciclo", "01").returncode == 0
        self.commit("registro ciclo 01")

    def fase01_encerrada(self) -> None:
        self.ciclo01_corrigido()
        assert self.cli("ciclo", "foo").returncode == 0
        self.preencher("correcao-foo-02/RELATORIO-02-ACHADOS.md", ACHADOS_BAIXA, "### A-001 · <preencher>")
        assert self.cli("resumo", "foo").returncode == 0
        r = self.cli("plano", "foo", "--ciclo", "02")
        assert "ENCERRAR" in r.stdout, r.stdout
        self.commit("ciclo 02 verificação")

    def fase02_registrada(self) -> None:
        self.fase01_encerrada()
        assert self.cli("melhorias", "foo").returncode == 0
        self.preencher("melhorias-foo/RELATORIO-MELHORIAS.md", MELHORIAS, "### M-001 · <preencher>")
        assert self.cli("resumo", "foo").returncode == 0
        assert self.cli("plano", "foo", "--melhorias").returncode == 0
        assert self.cli("aprovar", "foo", "--melhorias", "--confirmo", "foo").returncode == 0
        self.escrever("docs/melhorias/foo/melhorias-foo/handoff/M-001.md", HANDOFF_IMPL)
        self.commit("impl M-001")
        assert self.cli("registrar", "foo", "--melhorias").returncode == 0
        self.commit("registro melhorias")

    def fase03_completa(self) -> None:
        self.fase02_registrada()
        assert self.cli("final", "foo").returncode == 0
        arq = self.pasta / "relatorio-foo/RELATORIO-FINAL.md"
        texto = arq.read_text(encoding="utf-8")
        partes = texto.split("## Valor agregado à rota")[0]
        arq.write_text(partes + f"## Valor agregado à rota\n\n{VALOR}\n\n## Valor agregado à aplicação\n\n{VALOR}\n", encoding="utf-8")


class Base(unittest.TestCase):
    def setUp(self) -> None:
        self.r = Repo()

    def tearDown(self) -> None:
        self.r.fechar()

    def assertMorde(self, trecho: str) -> None:
        erros = self.r.erros()
        self.assertTrue(any(trecho in e for e in erros), f"esperado '{trecho}' em {erros}")
        self.assertEqual(self.r.gate(), 1)


class TestFluxoAprova(Base):
    def test_fluxo_completo_conclui(self) -> None:
        self.r.fase03_completa()
        self.assertEqual(self.r.erros(), [])
        self.assertEqual(self.r.gate(), 0)
        res = self.r.cli("concluir", "foo")
        self.assertEqual(res.returncode, 0, res.stdout)
        self.assertEqual(res.stdout.strip().splitlines(), ["CICLO FINALIZADO!", "-> docs/melhorias/foo"])

    def test_estrutura_de_pastas(self) -> None:
        self.r.fase03_completa()
        for rel in ("CONTEXTO.json", "PIPELINE.json", "correcao-foo-01/RELATORIO-01-ACHADOS.md",
                    "correcao-foo-01/RELATORIO-01-CORRECOES.md", "correcao-foo-01/PLANO-EVOLUCAO.md",
                    "correcao-foo-02/RELATORIO-02-ACHADOS.md", "melhorias-foo/RELATORIO-MELHORIAS.md",
                    "melhorias-foo/RELATORIO-IMPLEMENTACOES.md", "relatorio-foo/RELATORIO-FINAL.md"):
            self.assertTrue((self.r.pasta / rel).is_file(), rel)
        self.assertFalse((self.r.pasta / "correcao-foo-02/PLANO-EVOLUCAO.md").exists())

    def test_evidencia_do_ciclo_valida_no_commit_auditado(self) -> None:
        # A-001 já foi corrigido (linha removida), mas a evidência continua provada no commit auditado.
        self.r.ciclo01_corrigido()
        self.assertEqual(self.r.erros(), [])

    def test_backlog_fica_fora_do_plano(self) -> None:
        self.r.fase02_registrada()
        plano = (self.r.pasta / "melhorias-foo/PLANO-EVOLUCAO.md").read_text(encoding="utf-8")
        self.assertIn("M-001", plano)
        self.assertNotIn("M-002", plano)
        impl = (self.r.pasta / "melhorias-foo/RELATORIO-IMPLEMENTACOES.md").read_text(encoding="utf-8")
        self.assertIn("- **Status:** Backlog", impl)

    def test_prompts_do_plano_sao_ascii(self) -> None:
        self.r.ciclo01_auditado()
        self.r.cli("plano", "foo", "--ciclo", "01")
        texto = (self.r.pasta / "correcao-foo-01/PLANO-EVOLUCAO.md").read_text(encoding="utf-8")
        passos = [l for l in texto.splitlines() if l.startswith("  - ")]
        self.assertTrue(passos and all(p.isascii() for p in passos))
        self.assertIn("- **Artefato de Handoff:** `docs/melhorias/foo/correcao-foo-01/handoff/A-001.md`", texto)


class TestDecisaoDoLoop(unittest.TestCase):
    def item(self, sev: str, regressao: bool = False) -> N.Item:
        campos = {"Severidade": sev, **({"Regressão": "01/A-001"} if regressao else {})}
        return N.Item("A", 1, "x", campos)

    def test_regras(self) -> None:
        self.assertEqual(C.decidir([], 1), "encerrar")
        self.assertEqual(C.decidir([self.item("Baixa")], 1), "corrigir")
        self.assertEqual(C.decidir([self.item("Média")], 2), "encerrar")
        self.assertEqual(C.decidir([self.item("Alta")], 2), "corrigir")
        self.assertEqual(C.decidir([self.item("Baixa", regressao=True)], 3), "corrigir")


class TestCliBloqueia(Base):
    def test_ciclo_sem_registro_anterior(self) -> None:
        self.r.ciclo01_auditado()
        self.r.cli("plano", "foo", "--ciclo", "01")
        self.assertEqual(self.r.cli("ciclo", "foo").returncode, 1)

    def test_quarto_ciclo(self) -> None:
        self.r.fase0()
        estado = C.carregar(self.r.pasta)
        estado["ciclos"] = [{"nn": n, "commit": "x", "decisao": "corrigir", "commit_correcao": "y"} for n in (1, 2, 3)]
        C.salvar(self.r.pasta, estado)
        self.assertEqual(self.r.cli("ciclo", "foo").returncode, 1)

    def test_melhorias_com_fase01_aberta(self) -> None:
        self.r.ciclo01_corrigido()
        self.assertEqual(self.r.cli("melhorias", "foo").returncode, 1)

    def test_escopo_sujo(self) -> None:
        self.r.fase0()
        self.r.escrever("src/lib/fmt.ts", "// alterado\n")
        self.assertEqual(self.r.cli("ciclo", "foo").returncode, 1)

    def test_registrar_sem_handoff(self) -> None:
        self.r.ciclo01_auditado()
        self.r.cli("plano", "foo", "--ciclo", "01")
        self.r.cli("aprovar", "foo", "--ciclo", "01", "--confirmo", "foo")
        res = self.r.cli("registrar", "foo", "--ciclo", "01")
        self.assertEqual(res.returncode, 1)
        self.assertIn("handoff ausente", res.stdout)

    def test_concluir_sem_final(self) -> None:
        self.r.fase02_registrada()
        res = self.r.cli("concluir", "foo")
        self.assertEqual(res.returncode, 1)
        self.assertNotIn("CICLO FINALIZADO", res.stdout)


class TestGuardaMorde(Base):
    def test_correcoes_editadas_a_mao(self) -> None:
        self.r.ciclo01_corrigido()
        arq = self.r.pasta / "correcao-foo-01/RELATORIO-01-CORRECOES.md"
        arq.write_text(arq.read_text(encoding="utf-8").replace("Corrigido", "Corrigido!"), encoding="utf-8")
        self.assertMorde("editado à mão")

    def test_handoff_com_teste_inexistente(self) -> None:
        self.r.ciclo01_corrigido()
        self.r.escrever("docs/melhorias/foo/correcao-foo-01/handoff/A-001.md", HANDOFF_FIX.replace("tests/foo.test.ts", "tests/fantasma.test.ts"))
        self.assertMorde("caminho inexistente `tests/fantasma.test.ts`")

    def test_handoff_status_invalido(self) -> None:
        self.r.ciclo01_corrigido()
        self.r.escrever("docs/melhorias/foo/correcao-foo-01/handoff/A-001.md", HANDOFF_FIX.replace("fixed", "done"))
        self.assertMorde("fora do domínio")

    def test_critico_adiado(self) -> None:
        self.r.ciclo01_corrigido()
        arq = self.r.pasta / "correcao-foo-01/RELATORIO-01-ACHADOS.md"
        arq.write_text(arq.read_text(encoding="utf-8").replace("**Severidade:** Alta", "**Severidade:** Crítica"), encoding="utf-8")
        self.r.cli("resumo", "foo")
        self.r.escrever("docs/melhorias/foo/correcao-foo-01/handoff/A-001.md",
                        "- **Status:** deferred\n- **Notes:** blocked by upstream decision pending review\n")
        self.assertMorde("Crítico não pode ser adiado")

    def test_decisao_divergente(self) -> None:
        self.r.fase01_encerrada()
        estado = C.carregar(self.r.pasta)
        estado["ciclos"][1]["decisao"] = "corrigir"
        C.salvar(self.r.pasta, estado)
        self.assertMorde("diverge da regra")

    def test_plano_editado(self) -> None:
        self.r.ciclo01_auditado()
        self.r.cli("plano", "foo", "--ciclo", "01")
        arq = self.r.pasta / "correcao-foo-01/PLANO-EVOLUCAO.md"
        arq.write_text(arq.read_text(encoding="utf-8") + "\n### Ticket 2: extra\n", encoding="utf-8")
        self.assertMorde("PLANO-EVOLUCAO.md: desatualizado")

    def test_regressao_inexistente(self) -> None:
        self.r.ciclo01_corrigido()
        self.r.cli("ciclo", "foo")
        bloco = ACHADOS_BAIXA.replace("- **O que é:**", "- **Regressão:** 01/A-009\n- **O que é:**")
        self.r.preencher("correcao-foo-02/RELATORIO-02-ACHADOS.md", bloco, "### A-001 · <preencher>")
        self.r.cli("resumo", "foo")
        self.assertMorde("01/A-009 inexistente")

    def test_pasta_de_ciclo_orfa(self) -> None:
        self.r.fase0()
        (self.r.pasta / "correcao-foo-01").mkdir()
        self.assertMorde("divergem do PIPELINE.json")

    def test_narrativa_nao_preenchida(self) -> None:
        self.r.fase02_registrada()
        self.r.cli("final", "foo")
        self.assertMorde("placeholder")

    def test_final_gerado_editado(self) -> None:
        self.r.fase03_completa()
        arq = self.r.pasta / "relatorio-foo/RELATORIO-FINAL.md"
        arq.write_text(arq.read_text(encoding="utf-8").replace("| Corrigido |", "| Corrigido (100%) |"), encoding="utf-8")
        self.assertMorde("bloco GERADO desatualizado")

    def test_valor_agregado_raso(self) -> None:
        self.r.fase03_completa()
        arq = self.r.pasta / "relatorio-foo/RELATORIO-FINAL.md"
        texto = arq.read_text(encoding="utf-8")
        arq.write_text(texto.split("## Valor agregado à aplicação")[0] + "## Valor agregado à aplicação\n\nok\n", encoding="utf-8")
        self.assertMorde("rasa")


class TestAprovacaoEEvolucao(Base):
    def test_sem_aprovacao_morde(self) -> None:
        self.r.ciclo01_corrigido()
        estado = C.carregar(self.r.pasta)
        del estado["ciclos"][0]["aprovacao"]
        C.salvar(self.r.pasta, estado)
        self.assertMorde("sem aprovação humana")

    def test_plano_mudou_apos_aprovacao_morde(self) -> None:
        self.r.ciclo01_corrigido()
        estado = C.carregar(self.r.pasta)
        estado["ciclos"][0]["aprovacao"]["plano_sha256"] = "0" * 64
        C.salvar(self.r.pasta, estado)
        self.assertMorde("mudou depois da aprovação")

    def test_aprovar_com_confirmacao_errada(self) -> None:
        self.r.ciclo01_auditado()
        self.r.cli("plano", "foo", "--ciclo", "01")
        self.assertEqual(self.r.cli("aprovar", "foo", "--ciclo", "01", "--confirmo", "bar").returncode, 1)
        self.assertEqual(self.r.cli("aprovar", "foo", "--ciclo", "01").returncode, 1)

    def _stub_evolucao(self) -> None:
        # Só a existência importa: o bloqueio acontece antes de chamar o compilador.
        (self.r.raiz / "scripts/compilador_plano_evolucao.py").write_text("", encoding="utf-8")
        (self.r.raiz / "ecossistema.py").write_text("", encoding="utf-8")

    def test_evoluir_sem_aprovacao(self) -> None:
        self.r.ciclo01_auditado()
        self.r.cli("plano", "foo", "--ciclo", "01")
        self._stub_evolucao()
        res = self.r.cli("evoluir", "foo", "--ciclo", "01")
        self.assertEqual(res.returncode, 1)
        self.assertIn("pausa obrigatória", res.stdout)

    def test_evoluir_com_relatorio_nao_commitado(self) -> None:
        self.r.ciclo01_auditado()
        self.r.cli("plano", "foo", "--ciclo", "01")
        self.r.cli("aprovar", "foo", "--ciclo", "01", "--confirmo", "foo")
        self._stub_evolucao()
        res = self.r.cli("evoluir", "foo", "--ciclo", "01")
        self.assertEqual(res.returncode, 1)
        self.assertIn("RELATORIO-01-ACHADOS.md", res.stdout)

    def test_aprovacao_resiste_a_crlf(self) -> None:
        self.r.ciclo01_corrigido()
        arq = self.r.pasta / "correcao-foo-01/PLANO-EVOLUCAO.md"
        arq.write_bytes(arq.read_bytes().replace(b"\r\n", b"\n").replace(b"\n", b"\r\n"))
        self.assertEqual(self.r.erros(), [])
        arq.write_bytes(arq.read_bytes().replace(b"\r\n", b"\n"))
        self.assertEqual(self.r.erros(), [])

    def test_registrar_sem_aprovacao(self) -> None:
        self.r.ciclo01_auditado()
        self.r.cli("plano", "foo", "--ciclo", "01")
        self.r.escrever("tests/foo.test.ts", "// t\n")
        self.r.escrever("docs/melhorias/foo/correcao-foo-01/handoff/A-001.md", HANDOFF_FIX)
        res = self.r.cli("registrar", "foo", "--ciclo", "01")
        self.assertEqual(res.returncode, 1)
        self.assertIn("pausa obrigatória", res.stdout)

    def test_plano_declara_gate_do_ticket(self) -> None:
        self.r.ciclo01_auditado()
        self.r.cli("plano", "foo", "--ciclo", "01")
        texto = (self.r.pasta / "correcao-foo-01/PLANO-EVOLUCAO.md").read_text(encoding="utf-8")
        self.assertIn(f"- **Gate de Fase:** `{C.GATE_TICKET}`", texto)


sys.path.insert(0, str(RAIZ_REPO / "scripts"))
import compilador_plano_evolucao as CP  # noqa: E402
import gate_ticket as G  # noqa: E402


class TestCompiladorEvolucao(unittest.TestCase):
    """Contrato com scripts/compilador_plano_evolucao.py (pipeline de evolução)."""

    def compilar(self, pasta_plano: str, gate: bool) -> dict:
        with tempfile.TemporaryDirectory() as d:
            sub = Path(d) / pasta_plano
            sub.mkdir(parents=True)
            linha_gate = "- **Gate de Fase:** `npm test`\n" if gate else ""
            (sub / "PLANO-EVOLUCAO.md").write_text(
                "### Ticket 1: A-001 x\n- **Artefato de Handoff:** `h.md`\n" + linha_gate
                + "- **Construtor Prompt (EN):**\n  - Fix the bug.\n", encoding="utf-8")
            cfg = Path(d) / "cfg.json"
            cfg.write_text(json.dumps({"pipeline_evolucao_rotativo": [
                {"harness": "h", "model": "m", "comando_terminal": "c"}]}), encoding="utf-8")
            out = CP.compilar_plano_evolucao(sub / "PLANO-EVOLUCAO.md", cfg, Path(d) / "o.json")
            return json.loads(Path(out).read_text(encoding="utf-8"))

    def test_gate_por_ticket(self) -> None:
        self.assertEqual(self.compilar("dashboard/correcao-dashboard-01", True)["fases"][0]["gate_fase"], "npm test")

    def test_gate_padrao_sem_campo(self) -> None:
        self.assertEqual(self.compilar("dashboard/correcao-dashboard-01", False)["fases"][0]["gate_fase"], CP.GATE_TESTES)

    def test_nome_da_ferramenta_por_rota(self) -> None:
        m = self.compilar("dashboard/correcao-dashboard-02", False)
        self.assertEqual((m["target_tool"], m["pipeline_id"]), ("dashboard", "evolucao-dashboard-correcao-02"))
        self.assertEqual(self.compilar("dashboard/melhorias-dashboard", False)["pipeline_id"], "evolucao-dashboard-melhorias")

    def test_layout_ciclo_nn_inalterado(self) -> None:
        m = self.compilar("rotaprime-replica/ciclo-01", False)
        self.assertEqual((m["target_tool"], m["pipeline_id"]), ("rotaprime-replica", "evolucao-rotaprime-replica-ciclo-01"))


class TestMigracaoLegado(Base):
    def test_migra_e_aprova(self) -> None:
        r = self.r
        ctx = N.coletar_contexto(N.resolver_rota("foo", r.raiz), raiz=r.raiz)
        r.pasta.mkdir(parents=True)
        (r.pasta / N.ARQ_CONTEXTO).write_text(json.dumps(ctx), encoding="utf-8")
        cab = (f"# Relatório 01 — Achados · `foo`\n\n> Rota: `foo` · Slug: `foo` · Commit: `{ctx['commit']}` · Data: x\n\n"
               f"[CONTEXTO.md](CONTEXTO.md)\n\n{N.RESUMO_INICIO}\n{N.RESUMO_FIM}\n")
        texto = cab + ACHADOS
        texto = N.aplicar_resumo(texto, N.renderizar_resumo(N.parse_itens(texto), "achados"))
        (r.pasta / N.ARQ_ACHADOS).write_text(texto, encoding="utf-8")
        (r.pasta / N.ARQ_MELHORIAS).write_text("antigo", encoding="utf-8")
        self.assertEqual(r.cli("migrar", "foo").returncode, 0)
        self.assertTrue((r.pasta / "correcao-foo-01/RELATORIO-01-ACHADOS.md").is_file())
        self.assertTrue((r.pasta / "legado" / N.ARQ_MELHORIAS).is_file())
        self.assertFalse((r.pasta / N.ARQ_ACHADOS).exists())
        self.assertEqual(r.erros(), [])
        self.assertEqual(r.cli("plano", "foo", "--ciclo", "01").returncode, 0)


class TestGateTicket(unittest.TestCase):
    def test_liga_node_modules_do_repo_principal(self) -> None:
        with tempfile.TemporaryDirectory() as d:
            principal, wt = Path(d) / "principal", Path(d) / "wt"
            (principal / "node_modules" / "pkg").mkdir(parents=True)
            wt.mkdir()
            self.assertEqual(G.garantir_node_modules(wt, principal), "ligado")
            self.assertTrue((wt / "node_modules" / "pkg").is_dir())
            self.assertEqual(G.garantir_node_modules(wt, principal), "presente")
            # Remove só o link: o node_modules do principal tem de continuar intacto.
            if os.name == "nt":
                os.rmdir(wt / "node_modules")
            else:
                os.unlink(wt / "node_modules")
            self.assertTrue((principal / "node_modules" / "pkg").is_dir())

    def test_sem_node_modules_no_principal(self) -> None:
        with tempfile.TemporaryDirectory() as d:
            self.assertEqual(G.garantir_node_modules(Path(d) / "x", Path(d)), "ausente")


if __name__ == "__main__":
    unittest.main()
