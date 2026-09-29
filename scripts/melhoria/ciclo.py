# -*- coding: utf-8 -*-
"""
=============================================================================
APP-MELHORIA — PIPELINE EM FASES (layout por ciclo)
=============================================================================
docs/melhorias/<slug>/
  CONTEXTO.json · CONTEXTO.md · PIPELINE.json            (Fase 0)
  correcao-<slug>-NN/                                    (Fase 01, NN = 01..03)
    RELATORIO-NN-ACHADOS.md · PLANO-EVOLUCAO.md · handoff/A-NNN.md · RELATORIO-NN-CORRECOES.md
  melhorias-<slug>/                                      (Fase 02)
    RELATORIO-MELHORIAS.md · PLANO-EVOLUCAO.md · handoff/M-NNN.md · RELATORIO-IMPLEMENTACOES.md
  relatorio-<slug>/RELATORIO-FINAL.md                    (Fase 03)

Tudo aqui é determinístico e agnóstico de harness/LLM: o agente só escreve
achados, propostas, handoffs e a narrativa de valor; o resto é gerado e o
guarda compara o gerado com o arquivo (desatualizado = reprovado).
=============================================================================
"""

from __future__ import annotations

import hashlib
import io
import json
import re
import subprocess
import tarfile
import tempfile
from datetime import date
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple

import nucleo as N

ARQ_PIPELINE = "PIPELINE.json"
MAX_CICLOS = 3
ARQ_PLANO = "PLANO-EVOLUCAO.md"
DIR_HANDOFF = "handoff"
ARQ_MELHORIAS_CICLO = "RELATORIO-MELHORIAS.md"
ARQ_IMPLEMENTACOES = "RELATORIO-IMPLEMENTACOES.md"
ARQ_FINAL = "RELATORIO-FINAL.md"
DIR_TPL_CICLO = N.DIR_TEMPLATES / "ciclo"

GERADO_INICIO = "<!-- GERADO:INICIO -->"
GERADO_FIM = "<!-- GERADO:FIM -->"

# Handoff (escrito pelo Construtor, chaves em inglês) -> rótulo PT do relatório
STATUS_CORRECAO = {"fixed": "Corrigido", "false-positive": "Falso positivo", "deferred": "Adiado"}
STATUS_MELHORIA = {"implemented": "Implementado", "deferred": "Adiado"}
# Fase 02 implementa só o que cabe no escopo da rota; o resto vai para backlog com aprovação humana
TIPOS_IMPLEMENTAVEIS = ("Melhoria", "Feature")
ESFORCOS_IMPLEMENTAVEIS = ("P", "M")
SEVERIDADES_GATILHO = ("Crítica", "Alta")
# Pausas obrigatórias (aprovação humana registrada com o hash do plano aprovado)
CICLOS_COM_PAUSA = (1,)
# Gate de cada ticket na worktree: suíte TS (npm test) + suíte Python; liga node_modules do repo principal
GATE_TICKET = "python scripts/melhoria/gate_ticket.py"
# Tudo o que o Construtor precisa ler na worktree tem de estar commitado (a worktree nasce do commit)
FERRAMENTAL = ("scripts/melhoria", "gates/G_MELHORIA_ROTA.py", "scripts/compilador_plano_evolucao.py")
DIR_LEGADO = "legado"

_RE_CAMPO_HANDOFF = re.compile(r"^- \*\*([A-Za-z][A-Za-z ]*?):\*\*[ \t]*(.*)$", re.M)
_RE_REGRESSAO = re.compile(r"\b(\d{2})/(A-\d{3})\b")


# ---------------------------------------------------------------------------
# Nomes e estado
# ---------------------------------------------------------------------------

def dir_ciclo(slug: str, nn: int) -> str:
    return f"correcao-{slug}-{nn:02d}"


def arq_achados(nn: int) -> str:
    return f"RELATORIO-{nn:02d}-ACHADOS.md"


def arq_correcoes(nn: int) -> str:
    return f"RELATORIO-{nn:02d}-CORRECOES.md"


def dir_melhorias(slug: str) -> str:
    return f"melhorias-{slug}"


def dir_relatorio(slug: str) -> str:
    return f"relatorio-{slug}"


def eh_pipeline(pasta: Path) -> bool:
    return (pasta / ARQ_PIPELINE).is_file()


def carregar(pasta: Path) -> dict:
    return json.loads(N.ler(pasta / ARQ_PIPELINE))


def salvar(pasta: Path, estado: dict) -> None:
    (pasta / ARQ_PIPELINE).write_text(json.dumps(estado, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def _git(raiz: Path, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run(["git", *args], cwd=raiz, capture_output=True, text=True)


def novo_estado(ctx: dict, branch: Optional[str]) -> dict:
    return {
        "slug": ctx["slug"],
        "rota": ctx["rota"],
        "branch": branch,
        "commit_base": ctx["commit"],
        "criado_em": date.today().isoformat(),
        "ciclos": [],
        "melhorias": None,
        "final": None,
    }


def _ciclo(estado: dict, nn: int) -> dict:
    for c in estado["ciclos"]:
        if c["nn"] == nn:
            return c
    raise ValueError(f"ciclo {nn:02d} não existe no {ARQ_PIPELINE}")


# ---------------------------------------------------------------------------
# Snapshot do commit auditado (refs/evidências são provadas contra o código
# que foi auditado, não contra o código já corrigido)
# ---------------------------------------------------------------------------

def _snapshot(raiz: Path, commit: str, caminhos: Sequence[str]) -> Optional[tempfile.TemporaryDirectory]:
    if commit in ("", "sem-commit") or not caminhos:
        return None
    existentes = [c for c in sorted(set(caminhos)) if _git(raiz, "cat-file", "-e", f"{commit}:{c}").returncode == 0]
    tmp = tempfile.TemporaryDirectory()
    if existentes:
        res = subprocess.run(["git", "archive", "--format=tar", commit, "--", *existentes], cwd=raiz, capture_output=True)
        if res.returncode != 0:
            tmp.cleanup()
            return None
        with tarfile.open(fileobj=io.BytesIO(res.stdout)) as tar:
            tar.extractall(tmp.name)
    return tmp


def _refs(texto: str, campos: Sequence[str]) -> List[str]:
    caminhos = []
    for it in N.parse_itens(texto):
        for campo in campos:
            caminhos += [c for c, _, _ in N._RE_REF.findall(it.campos.get(campo, ""))]
    return caminhos


def _validar_no_commit(texto: str, raiz: Path, commit: str, campos: Sequence[str], fn) -> Tuple[List[str], List[N.Item]]:
    snap = _snapshot(raiz, commit, _refs(texto, campos))
    if snap is None:
        return fn(raiz)
    try:
        return fn(Path(snap.name))
    finally:
        snap.cleanup()


# ---------------------------------------------------------------------------
# Instanciação de templates
# ---------------------------------------------------------------------------

def _instanciar(nome_tpl: str, ctx: dict, commit: str, extra: Dict[str, str], raiz: Path) -> str:
    tpl = N.ler(raiz / DIR_TPL_CICLO / nome_tpl) if (raiz / DIR_TPL_CICLO / nome_tpl).is_file() \
        else N.ler(N.RAIZ / DIR_TPL_CICLO / nome_tpl)
    arquivos = "\n".join(f"- `{p}`" for p in ctx["primarios"] + ctx["layouts"])
    trocas = {"{{ROTA}}": str(ctx["rota"]), "{{SLUG}}": str(ctx["slug"]), "{{COMMIT}}": commit,
              "{{DATA}}": date.today().isoformat(), "{{ARQUIVOS}}": arquivos, **extra}
    for k, v in trocas.items():
        tpl = tpl.replace(k, v)
    return tpl


def arquivos_sujos(raiz: Path, caminhos: Sequence[str]) -> List[str]:
    if not caminhos:
        return []
    res = _git(raiz, "status", "--porcelain", "--", *caminhos)
    return [linha[3:].strip() for linha in res.stdout.splitlines() if linha.strip()]


# ---------------------------------------------------------------------------
# Decisão do loop (Fase 01)
# ---------------------------------------------------------------------------

def decidir(itens: List[N.Item], nn: int) -> str:
    """Ciclo 01 corrige se houver achado. Ciclos 02-03 só corrigem com Crítica/Alta ou regressão."""
    if not itens:
        return "encerrar"
    if nn == 1:
        return "corrigir"
    gatilho = any(it.campos.get("Severidade") in SEVERIDADES_GATILHO or "Regressão" in it.campos for it in itens)
    return "corrigir" if gatilho else "encerrar"


def fase01_fechada(estado: dict) -> Tuple[bool, str]:
    if not estado["ciclos"]:
        return False, "nenhum ciclo de correção criado (rode: ciclo <slug>)"
    ult = estado["ciclos"][-1]
    if ult.get("decisao") == "encerrar":
        return True, f"ciclo {ult['nn']:02d} encerrou o loop"
    if ult.get("decisao") == "corrigir" and ult.get("commit_correcao") and ult["nn"] >= MAX_CICLOS:
        return True, f"limite de {MAX_CICLOS} ciclos atingido"
    if ult.get("decisao") == "corrigir" and ult.get("commit_correcao"):
        return False, f"ciclo {ult['nn']:02d} corrigido: reauditar (rode: ciclo <slug>)"
    return False, f"ciclo {ult['nn']:02d} em andamento (decida, evolua e registre)"


def elegivel(it: N.Item) -> bool:
    return it.campos.get("Tipo") in TIPOS_IMPLEMENTAVEIS and it.campos.get("Esforço") in ESFORCOS_IMPLEMENTAVEIS


# ---------------------------------------------------------------------------
# Plano de evolução (contrato do pipeline de evolução: scripts/compilador_plano_evolucao.py)
# ---------------------------------------------------------------------------

def _rel(p: Path, raiz: Path) -> str:
    return p.resolve().relative_to(raiz.resolve()).as_posix()


def renderizar_plano(pasta: Path, raiz: Path, alvo: str, nn: Optional[int] = None) -> str:
    estado = carregar(pasta)
    slug = estado["slug"]
    if alvo == "ciclo":
        sub = pasta / dir_ciclo(slug, nn)
        relatorio = sub / arq_achados(nn)
        itens = N.parse_itens(N.ler(relatorio))
        cabeca = f"# PLANO-EVOLUCAO — correção · `{slug}` · ciclo {nn:02d}"
    else:
        sub = pasta / dir_melhorias(slug)
        relatorio = sub / ARQ_MELHORIAS_CICLO
        itens = [it for it in N.parse_itens(N.ler(relatorio)) if elegivel(it)]
        cabeca = f"# PLANO-EVOLUCAO — melhorias · `{slug}`"
    rel_rel = _rel(relatorio, raiz)
    tpl_handoff = (DIR_TPL_CICLO / ("HANDOFF-CORRECAO.md" if alvo == "ciclo" else "HANDOFF-MELHORIA.md")).as_posix()
    linhas = [cabeca, "", f"> Gerado por `app_melhoria.py plano`. Não editar à mão. Fonte: `{rel_rel}`", ""]
    for i, it in enumerate(itens, start=1):
        handoff = _rel(sub / DIR_HANDOFF / f"{it.ident}.md", raiz)
        escopo = " ".join(c for c, _, _ in N._RE_REF.findall(it.campos.get("Onde" if alvo == "ciclo" else "Ancoragem", "")))
        if alvo == "ciclo":
            passos = [
                f"Read finding {it.ident} in {rel_rel}: fields Onde, Evidencia, Plano.",
                f"Scope files: {escopo or 'see finding'}",
                "Confirm defect exists at audited location. If absent, change no code and report false-positive.",
                "Write failing test first under tests/. Run. Assert failure.",
                "Apply minimal fix. Keep diff inside finding scope.",
                "Run Verificar step of finding plan. Run typecheck, lint, full test suite. Assert exit 0.",
                f"Write handoff {handoff} following {tpl_handoff}.",
            ]
        else:
            passos = [
                f"Read proposal {it.ident} in {rel_rel}: fields Ancoragem, Plano, Aceite.",
                f"Anchor files: {escopo or 'see proposal'}",
                "Execute phases in order. Per phase: failing test first, implement, run Aceite check.",
                "Touch only route scope. No database migration, no security policy change without human approval.",
                "Run typecheck, lint, full test suite. Assert exit 0.",
                f"Write handoff {handoff} following {tpl_handoff}.",
            ]
        linhas += [
            f"### Ticket {i}: {it.ident} {it.titulo}",
            f"- **Artefato de Handoff:** `{handoff}`",
            f"- **Gate de Fase:** `{GATE_TICKET}`",
            "- **Construtor Prompt (EN):**",
            *[f"  - {p}" for p in passos],
            "",
        ]
    return "\n".join(linhas).rstrip() + "\n"


# ---------------------------------------------------------------------------
# Handoffs
# ---------------------------------------------------------------------------

def parse_handoff(texto: str) -> Dict[str, str]:
    return {k.strip(): v.strip() for k, v in _RE_CAMPO_HANDOFF.findall(N._limpar(texto))}


def validar_handoff(it: N.Item, h: Optional[Dict[str, str]], raiz: Path, dominio: Dict[str, str], ok: str) -> List[str]:
    if h is None:
        return [f"{it.ident}: handoff ausente ({DIR_HANDOFF}/{it.ident}.md)"]
    erros: List[str] = []
    st = h.get("Status", "")
    if st not in dominio:
        return [f"{it.ident}: handoff Status '{st}' fora do domínio {list(dominio)}"]
    if st == ok:
        for campo in ("Files", "Test"):
            refs = N._RE_REF.findall(h.get(campo, ""))
            if not refs:
                erros.append(f"{it.ident}: handoff '{campo}' sem referência `caminho`")
            for c, _, _ in refs:
                if not (raiz / c).exists():
                    erros.append(f"{it.ident}: handoff '{campo}' referencia caminho inexistente `{c}`")
        if len(N._normalizar_ws(h.get("Verify", ""))) < 15:
            erros.append(f"{it.ident}: handoff 'Verify' ausente ou raso (< 15 caracteres)")
    else:
        if len(N._normalizar_ws(h.get("Notes", ""))) < 20:
            erros.append(f"{it.ident}: handoff '{st}' exige 'Notes' com justificativa (≥ 20 caracteres)")
        if st == "deferred" and it.campos.get("Severidade") == "Crítica":
            erros.append(f"{it.ident}: achado Crítico não pode ser adiado (fixed ou false-positive)")
    return erros


def _handoffs(sub: Path, itens: List[N.Item]) -> Dict[str, Optional[Dict[str, str]]]:
    out: Dict[str, Optional[Dict[str, str]]] = {}
    for it in itens:
        arq = sub / DIR_HANDOFF / f"{it.ident}.md"
        out[it.ident] = parse_handoff(N.ler(arq)) if arq.is_file() else None
    return out


# ---------------------------------------------------------------------------
# Registros gerados (CORREÇÕES / IMPLEMENTAÇÕES)
# ---------------------------------------------------------------------------

def _celula(v: str) -> str:
    return N._normalizar_ws(v).replace("|", "\\|") or "—"


def renderizar_correcoes(estado: dict, nn: int, itens: List[N.Item], hs: Dict[str, Optional[Dict[str, str]]]) -> str:
    c = _ciclo(estado, nn)
    slug = estado["slug"]
    cont = {v: 0 for v in STATUS_CORRECAO.values()}
    corpo: List[str] = []
    for it in itens:
        h = hs.get(it.ident) or {}
        st = STATUS_CORRECAO.get(h.get("Status", ""), "Pendente")
        cont[st] = cont.get(st, 0) + 1
        corpo += [
            f"### {it.ident} · {it.titulo}",
            f"- **Severidade:** {it.campos.get('Severidade', '?')}",
            f"- **Status:** {st}",
            f"- **Antes:** {_celula(it.campos.get('Onde', ''))} — {_celula(it.campos.get('Evidência', it.campos.get('O que é', '')))}",
            f"- **Depois:** {_celula(h.get('Files', ''))}",
            f"- **Teste:** {_celula(h.get('Test', ''))}",
            f"- **Verificação:** {_celula(h.get('Verify', ''))}",
            f"- **Nota:** {_celula(h.get('Notes', ''))}",
            "",
        ]
    linhas = [
        f"# Relatório {nn:02d} — Correções · `{estado['rota']}`",
        "",
        f"> Slug: `{slug}` · Ciclo: {nn:02d} · Commit auditado: `{c['commit']}` · "
        f"Commit pós-correção: `{c.get('commit_correcao', '?')}`",
        f"> Gerado por `app_melhoria.py registrar {slug} --ciclo {nn:02d}` a partir de "
        f"[{arq_achados(nn)}]({arq_achados(nn)}) e `{DIR_HANDOFF}/`. Não editar à mão.",
        "",
        "## Resumo",
        "",
        f"**Total:** {len(itens)}",
        "",
        "| " + " | ".join(cont) + " |",
        "|" + "---|" * len(cont),
        "| " + " | ".join(str(n) for n in cont.values()) + " |",
        "",
        "## Itens",
        "",
        *corpo,
    ]
    return "\n".join(linhas).rstrip() + "\n"


def renderizar_implementacoes(estado: dict, itens: List[N.Item], hs: Dict[str, Optional[Dict[str, str]]]) -> str:
    slug = estado["slug"]
    m = estado["melhorias"] or {}
    cont = {"Implementado": 0, "Adiado": 0, "Backlog": 0}
    corpo: List[str] = []
    for it in itens:
        if not elegivel(it):
            st, h = "Backlog", {"Notes": f"{it.campos.get('Tipo')} · esforço {it.campos.get('Esforço')}: exige aprovação humana"}
        else:
            h = hs.get(it.ident) or {}
            st = STATUS_MELHORIA.get(h.get("Status", ""), "Pendente")
        cont[st] = cont.get(st, 0) + 1
        corpo += [
            f"### {it.ident} · {it.titulo}",
            f"- **Tipo:** {it.campos.get('Tipo', '?')} · **Prioridade:** {it.campos.get('Prioridade', '?')} · "
            f"**Esforço:** {it.campos.get('Esforço', '?')}",
            f"- **Status:** {st}",
            f"- **Ancoragem:** {_celula(it.campos.get('Ancoragem', ''))}",
            f"- **Entregue em:** {_celula(h.get('Files', ''))}",
            f"- **Teste:** {_celula(h.get('Test', ''))}",
            f"- **Aceite verificado:** {_celula(h.get('Verify', ''))}",
            f"- **Nota:** {_celula(h.get('Notes', ''))}",
            "",
        ]
    linhas = [
        f"# Relatório de Implementações · `{estado['rota']}`",
        "",
        f"> Slug: `{slug}` · Commit auditado: `{m.get('commit', '?')}` · "
        f"Commit pós-implementação: `{m.get('commit_implementacao', '?')}`",
        f"> Gerado por `app_melhoria.py registrar {slug} --melhorias` a partir de "
        f"[{ARQ_MELHORIAS_CICLO}]({ARQ_MELHORIAS_CICLO}) e `{DIR_HANDOFF}/`. Não editar à mão.",
        "",
        "## Resumo",
        "",
        f"**Total:** {len(itens)}",
        "",
        "| " + " | ".join(cont) + " |",
        "|" + "---|" * len(cont),
        "| " + " | ".join(str(n) for n in cont.values()) + " |",
        "",
        "## Itens",
        "",
        *corpo,
    ]
    return "\n".join(linhas).rstrip() + "\n"


def erros_registro(sub: Path, itens: List[N.Item], raiz: Path, alvo: str) -> List[str]:
    hs = _handoffs(sub, itens)
    erros: List[str] = []
    for it in itens:
        if alvo == "ciclo":
            erros += validar_handoff(it, hs[it.ident], raiz, STATUS_CORRECAO, "fixed")
        elif elegivel(it):
            erros += validar_handoff(it, hs[it.ident], raiz, STATUS_MELHORIA, "implemented")
    return erros


# ---------------------------------------------------------------------------
# Relatório final (bloco gerado + narrativa de valor escrita pelo agente)
# ---------------------------------------------------------------------------

def _achados_ciclo(pasta: Path, slug: str, nn: int) -> List[N.Item]:
    arq = pasta / dir_ciclo(slug, nn) / arq_achados(nn)
    return N.parse_itens(N.ler(arq)) if arq.is_file() else []


def renderizar_final_gerado(pasta: Path, estado: dict) -> str:
    slug = estado["slug"]
    f = estado.get("final") or {}
    linhas = [
        GERADO_INICIO,
        "",
        "## Linha do tempo",
        "",
        f"- **Branch:** `{estado.get('branch') or '—'}` · **Commit base:** `{estado['commit_base']}` · "
        f"**Commit final:** `{f.get('commit', '?')}`",
        f"- **Diff base→final:** {f.get('diffstat') or '—'}",
        f"- **Arquivos de teste:** {f.get('testes_antes', '?')} → {f.get('testes_depois', '?')}",
        "",
        "| Ciclo | Commit auditado | Achados | Decisão | Commit pós-correção |",
        "|---|---|---|---|---|",
    ]
    for c in estado["ciclos"]:
        n = len(_achados_ciclo(pasta, slug, c["nn"]))
        linhas.append(f"| {c['nn']:02d} | `{c['commit']}` | {n} | {c.get('decisao', '—')} | `{c.get('commit_correcao') or '—'}` |")
    linhas += ["", "## A. Correções — antes × depois", ""]
    backlog_a: List[str] = []
    for c in estado["ciclos"]:
        nn = c["nn"]
        itens = _achados_ciclo(pasta, slug, nn)
        sub = pasta / dir_ciclo(slug, nn)
        if c.get("decisao") != "corrigir":
            backlog_a += [f"| {nn:02d}/{it.ident} | {it.campos.get('Severidade', '?')} | {_celula(it.titulo)} | ciclo de verificação: abaixo do gatilho |" for it in itens]
            continue
        hs = _handoffs(sub, itens)
        linhas += [f"### Ciclo {nn:02d}", "", "| ID | Severidade | Achado | Antes | Depois | Status | Teste |", "|---|---|---|---|---|---|---|"]
        for it in itens:
            h = hs.get(it.ident) or {}
            st = STATUS_CORRECAO.get(h.get("Status", ""), "Pendente")
            linhas.append(
                f"| {it.ident} | {it.campos.get('Severidade', '?')} | {_celula(it.titulo)} | {_celula(it.campos.get('Onde', ''))} | "
                f"{_celula(h.get('Files', ''))} | {st} | {_celula(h.get('Test', ''))} |"
            )
            if st != "Corrigido":
                backlog_a.append(f"| {nn:02d}/{it.ident} | {it.campos.get('Severidade', '?')} | {_celula(it.titulo)} | {st}: {_celula(h.get('Notes', ''))} |")
        linhas.append("")
    linhas += ["## B. Melhorias — antes × depois", ""]
    backlog_m: List[str] = []
    arq_m = pasta / dir_melhorias(slug) / ARQ_MELHORIAS_CICLO
    if arq_m.is_file():
        itens = N.parse_itens(N.ler(arq_m))
        hs = _handoffs(pasta / dir_melhorias(slug), itens)
        linhas += ["| ID | Tipo | Proposta | Antes (ancoragem) | Depois (entregue) | Aceite verificado |", "|---|---|---|---|---|---|"]
        for it in itens:
            h = hs.get(it.ident) or {}
            if elegivel(it) and h.get("Status") == "implemented":
                linhas.append(
                    f"| {it.ident} | {it.campos.get('Tipo')} | {_celula(it.titulo)} | {_celula(it.campos.get('Ancoragem', ''))} | "
                    f"{_celula(h.get('Files', ''))} | {_celula(h.get('Verify', ''))} |"
                )
            else:
                motivo = "exige aprovação humana" if not elegivel(it) else f"adiado: {_celula(h.get('Notes', ''))}"
                backlog_m.append(f"| {it.ident} | {it.campos.get('Tipo')} · {it.campos.get('Esforço')} | {_celula(it.titulo)} | {motivo} |")
        linhas.append("")
    linhas += ["## Backlog remanescente", "", "| ID | Severidade | Achado | Motivo |", "|---|---|---|---|", *backlog_a, "",
               "| ID | Tipo · Esforço | Proposta | Motivo |", "|---|---|---|---|", *backlog_m, "", GERADO_FIM]
    return "\n".join(linhas)


def ler_n_tickets(plano: Path) -> int:
    return len(re.findall(r"^###\s+Ticket\s+\d+:", N.ler(plano), re.M))


# ---------------------------------------------------------------------------
# Aprovação humana (pausas obrigatórias) e pré-condições da evolução
# ---------------------------------------------------------------------------

def hash_plano(sub: Path) -> Optional[str]:
    arq = sub / ARQ_PLANO
    if not arq.is_file():
        return None
    # Conteúdo normalizado (LF): CRLF do Windows vs LF do checkout não invalida a aprovação
    return hashlib.sha256(N.ler(arq).encode("utf-8")).hexdigest()


def aprovacao(sub: Path, por: str, modo: str) -> dict:
    return {"plano_sha256": hash_plano(sub), "em": date.today().isoformat(), "por": por, "modo": modo}


def erros_aprovacao(etapa: dict, sub: Path) -> List[str]:
    ap = etapa.get("aprovacao")
    if not ap:
        return ["evolução sem aprovação humana registrada (rode: app_melhoria.py aprovar)"]
    if ap.get("plano_sha256") != hash_plano(sub):
        return [f"{ARQ_PLANO} mudou depois da aprovação (aprove de novo)"]
    return []


def pendencias_git(raiz: Path, caminhos: Sequence[str]) -> List[str]:
    """Caminhos não commitados: a worktree de evolução nasce do commit e não os enxergaria."""
    existentes = [c for c in caminhos if (raiz / c).exists()]
    if not existentes:
        return []
    res = _git(raiz, "status", "--porcelain", "--untracked-files=all", "--", *existentes)
    return [linha[3:].strip() for linha in res.stdout.splitlines() if linha.strip()]


# ---------------------------------------------------------------------------
# Migração do layout legado (relatórios na raiz da pasta da rota)
# ---------------------------------------------------------------------------

def migrar_legado(pasta: Path) -> dict:
    """Legado -> Fase 01 ciclo 01 (achados) + legado/ (propostas antigas, só referência)."""
    ctx = json.loads(N.ler(pasta / N.ARQ_CONTEXTO))
    slug, commit = ctx["slug"], ctx["commit"]
    achados = N.ler(pasta / N.ARQ_ACHADOS)
    achados = achados.replace(f"Slug: `{slug}` · Commit:", f"Slug: `{slug}` · Ciclo: 01 · Commit:", 1)
    achados = achados.replace("[CONTEXTO.md](CONTEXTO.md)", "[CONTEXTO.md](../CONTEXTO.md)", 1)
    sub = pasta / dir_ciclo(slug, 1)
    sub.mkdir(parents=True, exist_ok=True)
    (sub / arq_achados(1)).write_text(achados, encoding="utf-8")
    (pasta / N.ARQ_ACHADOS).unlink()
    if (pasta / N.ARQ_MELHORIAS).is_file():
        (pasta / DIR_LEGADO).mkdir(exist_ok=True)
        (pasta / N.ARQ_MELHORIAS).replace(pasta / DIR_LEGADO / N.ARQ_MELHORIAS)
    estado = novo_estado(ctx, None)
    estado["ciclos"].append({"nn": 1, "commit": commit, "decisao": None, "commit_correcao": None})
    salvar(pasta, estado)
    return estado


def extrair_gerado(texto: str) -> Optional[str]:
    i, f = texto.find(GERADO_INICIO), texto.find(GERADO_FIM)
    if i < 0 or f < i:
        return None
    return texto[i: f + len(GERADO_FIM)]


def contar_testes(raiz: Path, commit: str) -> int:
    res = _git(raiz, "ls-tree", "-r", "--name-only", commit, "--", "tests")
    return sum(1 for linha in res.stdout.splitlines() if re.search(r"\.test\.[jt]sx?$|/test_[^/]+\.py$", linha))


# ---------------------------------------------------------------------------
# Validação completa (guarda)
# ---------------------------------------------------------------------------

def _validar_relatorio_base(nome: str, texto: str, commit: str) -> List[str]:
    erros = []
    limpo = N._limpar(N._RE_BLOCO_CODIGO.sub("", texto))
    for ph in N.PLACEHOLDERS:
        if ph in limpo:
            erros.append(f"{nome}: placeholder '{ph}' não preenchido")
    if f"Commit: `{commit}`" not in texto:
        erros.append(f"{nome}: cabeçalho sem 'Commit: `{commit}`' do {ARQ_PIPELINE}")
    return erros


def _validar_resumo(nome: str, texto: str, itens: List[N.Item], tipo: str, slug: str) -> List[str]:
    bloco = N.extrair_resumo(texto)
    if bloco is None:
        return [f"{nome}: marcadores de RESUMO ausentes"]
    if bloco != N.renderizar_resumo(itens, tipo):
        return [f"{nome}: RESUMO desatualizado (rode: app_melhoria.py resumo {slug})"]
    return []


def _comparar_gerado(nome: str, arq: Path, esperado: str, comando: str) -> List[str]:
    if not arq.is_file():
        return [f"{nome} ausente (rode: {comando})"]
    if N.ler(arq) != esperado:
        return [f"{nome}: desatualizado ou editado à mão (rode: {comando})"]
    return []


def validar_pipeline(pasta: Path, raiz: Path) -> List[str]:
    try:
        estado = carregar(pasta)
    except (json.JSONDecodeError, OSError) as exc:
        return [f"{ARQ_PIPELINE} inválido: {exc}"]
    slug = estado.get("slug")
    erros: List[str] = []
    if slug != pasta.name:
        return [f"slug do {ARQ_PIPELINE} '{slug}' difere da pasta '{pasta.name}'"]
    if not (pasta / N.ARQ_CONTEXTO).is_file():
        erros.append(f"{N.ARQ_CONTEXTO} ausente")

    finalizado = bool(estado.get("final"))
    esperados = [c["nn"] for c in estado["ciclos"]]
    if esperados != list(range(1, len(esperados) + 1)) or len(esperados) > MAX_CICLOS:
        erros.append(f"ciclos {esperados} fora da sequência 01..{MAX_CICLOS:02d}")
    no_disco = sorted(p.name for p in pasta.iterdir() if p.is_dir() and p.name.startswith(f"correcao-{slug}-"))
    if no_disco != [dir_ciclo(slug, n) for n in esperados]:
        erros.append(f"pastas de ciclo {no_disco} divergem do {ARQ_PIPELINE}")

    ids_por_ciclo: Dict[int, List[str]] = {}
    for idx, c in enumerate(estado["ciclos"]):
        nn = c["nn"]
        sub = pasta / dir_ciclo(slug, nn)
        ultimo = idx == len(estado["ciclos"]) - 1
        nome = f"{sub.name}/{arq_achados(nn)}"
        arq = sub / arq_achados(nn)
        if not arq.is_file():
            erros.append(f"{nome} ausente")
            continue
        texto = N.ler(arq)
        erros += _validar_relatorio_base(nome, texto, c["commit"])
        e, itens = _validar_no_commit(texto, raiz, c["commit"], ("Onde",),
                                      lambda r: N.validar_achados(texto, r, commit=c["commit"]))
        erros += [f"{nome}: {x}" for x in e]
        erros += _validar_resumo(nome, texto, itens, "achados", slug)
        ids_por_ciclo[nn] = [i.ident for i in itens]
        for it in itens:
            for cn, aid in _RE_REGRESSAO.findall(it.campos.get("Regressão", "")):
                if int(cn) >= nn or aid not in ids_por_ciclo.get(int(cn), []):
                    erros.append(f"{nome}: {it.ident}: 'Regressão' cita {cn}/{aid} inexistente em ciclo anterior")
        decisao = c.get("decisao")
        if decisao is not None and decisao != decidir(itens, nn):
            erros.append(f"{nome}: decisão '{decisao}' diverge da regra ('{decidir(itens, nn)}')")
        if (sub / ARQ_PLANO).is_file() or decisao == "corrigir":
            if decisao != "corrigir":
                erros.append(f"{sub.name}: {ARQ_PLANO} presente sem decisão 'corrigir'")
            else:
                erros += [f"{sub.name}/{x}" for x in _comparar_gerado(
                    ARQ_PLANO, sub / ARQ_PLANO, renderizar_plano(pasta, raiz, "ciclo", nn), f"app_melhoria.py plano {slug} --ciclo {nn:02d}")]
        exige_registro = decisao == "corrigir" and (not ultimo or finalizado or c.get("commit_correcao"))
        if exige_registro and nn in CICLOS_COM_PAUSA:
            erros += [f"{sub.name}: {x}" for x in erros_aprovacao(c, sub)]
        if exige_registro:
            erros += [f"{sub.name}/{x}" for x in erros_registro(sub, itens, raiz, "ciclo")]
            if not c.get("commit_correcao"):
                erros.append(f"{sub.name}: ciclo não registrado (rode: app_melhoria.py registrar {slug} --ciclo {nn:02d})")
            else:
                hs = _handoffs(sub, itens)
                erros += [f"{sub.name}/{x}" for x in _comparar_gerado(
                    arq_correcoes(nn), sub / arq_correcoes(nn), renderizar_correcoes(estado, nn, itens, hs),
                    f"app_melhoria.py registrar {slug} --ciclo {nn:02d}")]
        elif not ultimo and decisao is None:
            erros.append(f"{nome}: ciclo sem decisão (rode: app_melhoria.py plano {slug} --ciclo {nn:02d})")

    m = estado.get("melhorias")
    sub_m = pasta / dir_melhorias(slug)
    if m is None and sub_m.is_dir():
        erros.append(f"{sub_m.name}/ existe mas {ARQ_PIPELINE} não registra a Fase 02")
    if m is not None:
        fechada, motivo = fase01_fechada(estado)
        if not fechada:
            erros.append(f"Fase 02 iniciada com Fase 01 aberta: {motivo}")
        nome = f"{sub_m.name}/{ARQ_MELHORIAS_CICLO}"
        arq = sub_m / ARQ_MELHORIAS_CICLO
        if not arq.is_file():
            erros.append(f"{nome} ausente")
        else:
            texto = N.ler(arq)
            erros += _validar_relatorio_base(nome, texto, m["commit"])
            todos_ids = sorted({i for ids in ids_por_ciclo.values() for i in ids})
            e, itens = _validar_no_commit(texto, raiz, m["commit"], ("Ancoragem",),
                                          lambda r: N.validar_melhorias(texto, todos_ids, r))
            erros += [f"{nome}: {x}" for x in e]
            erros += _validar_resumo(nome, texto, itens, "melhorias", slug)
            if (sub_m / ARQ_PLANO).is_file() or m.get("commit_implementacao") or finalizado:
                erros += [f"{sub_m.name}/{x}" for x in _comparar_gerado(
                    ARQ_PLANO, sub_m / ARQ_PLANO, renderizar_plano(pasta, raiz, "melhorias"), f"app_melhoria.py plano {slug} --melhorias")]
            if m.get("commit_implementacao") or finalizado:
                erros += [f"{sub_m.name}: {x}" for x in erros_aprovacao(m, sub_m)]
                erros += [f"{sub_m.name}/{x}" for x in erros_registro(sub_m, itens, raiz, "melhorias")]
                if not m.get("commit_implementacao"):
                    erros.append(f"{sub_m.name}: implementações não registradas (rode: app_melhoria.py registrar {slug} --melhorias)")
                else:
                    hs = _handoffs(sub_m, itens)
                    erros += [f"{sub_m.name}/{x}" for x in _comparar_gerado(
                        ARQ_IMPLEMENTACOES, sub_m / ARQ_IMPLEMENTACOES, renderizar_implementacoes(estado, itens, hs),
                        f"app_melhoria.py registrar {slug} --melhorias")]

    if finalizado:
        if m is None or not m.get("commit_implementacao"):
            erros.append("Fase 03 gerada antes de registrar a Fase 02")
        sub_f = pasta / dir_relatorio(slug)
        arq = sub_f / ARQ_FINAL
        nome = f"{sub_f.name}/{ARQ_FINAL}"
        if not arq.is_file():
            erros.append(f"{nome} ausente (rode: app_melhoria.py final {slug})")
        else:
            texto = N.ler(arq)
            limpo = N._limpar(texto)
            for ph in N.PLACEHOLDERS:
                if ph in limpo:
                    erros.append(f"{nome}: placeholder '{ph}' não preenchido (narrativa de valor agregado)")
            if extrair_gerado(texto) != renderizar_final_gerado(pasta, estado):
                erros.append(f"{nome}: bloco GERADO desatualizado ou editado à mão (rode: app_melhoria.py final {slug})")
            for secao in ("## Valor agregado à rota", "## Valor agregado à aplicação"):
                corpo = texto.split(secao, 1)[1].split("\n## ", 1)[0] if secao in texto else ""
                if len(N._normalizar_ws(N._limpar(corpo))) < 80:
                    erros.append(f"{nome}: seção '{secao[3:]}' ausente ou rasa (< 80 caracteres)")
    return erros
