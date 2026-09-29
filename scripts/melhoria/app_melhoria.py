#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
APP-MELHORIA — MÁQUINA DETERMINÍSTICA (CLI) · pipeline em fases
=============================================================================
Fase 0   init <rota> [--sem-branch] [--forcar]   pasta da rota + CONTEXTO + PIPELINE.json + branch melhoria/<slug>
Fase 01  ciclo <slug>                             cria correcao-<slug>-NN/ + RELATORIO-NN-ACHADOS.md (NN ≤ 03)
         plano <slug> --ciclo NN                  decide CORRIGIR/ENCERRAR e gera PLANO-EVOLUCAO.md
         aprovar <slug> --ciclo 01 [--confirmo <slug>]   pausa obrigatória (ciclo 01 e melhorias)
         evoluir <slug> --ciclo NN [--aprovar]    compila o plano e aciona o pipeline de evolução
         registrar <slug> --ciclo NN              valida handoffs e gera RELATORIO-NN-CORRECOES.md
Fase 02  melhorias <slug>                         cria melhorias-<slug>/ + RELATORIO-MELHORIAS.md
         plano|evoluir|registrar <slug> --melhorias
Fase 03  final <slug>                             gera relatorio-<slug>/RELATORIO-FINAL.md (bloco GERADO)
         concluir <slug>                          guarda completo; imprime "CICLO FINALIZADO!" se exit 0
Apoio    rotas · migrar <slug> (layout legado -> fases) · resumo <slug> · status <slug> · commit <slug> --mensagem "..."

Saída: exit 0 = sucesso ; exit 1 = falha.
=============================================================================
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path
from typing import List, Optional

sys.path.insert(0, str(Path(__file__).resolve().parent))
import nucleo as N  # noqa: E402
import ciclo as C  # noqa: E402

RAIZ = N.RAIZ


def _msg(texto: str) -> None:
    print(f"[app-melhoria] {texto}")


def _pasta(slug: str) -> Path:
    return RAIZ / N.DIR_MELHORIAS / slug


def _slug_de(alvo: str) -> str:
    if (RAIZ / N.DIR_MELHORIAS / alvo / N.ARQ_CONTEXTO).is_file():
        return alvo
    return N.slug_rota(alvo)


def _estado(slug: str) -> Optional[dict]:
    pasta = _pasta(slug)
    if not C.eh_pipeline(pasta):
        _msg(f"{N.rel(pasta)} sem {C.ARQ_PIPELINE} (rode: init <rota>)")
        return None
    return C.carregar(pasta)


def _escopo(pasta: Path) -> List[str]:
    return sorted(json.loads(N.ler(pasta / N.ARQ_CONTEXTO))["arquivos"])


def _exigir_limpo(pasta: Path, permitir: bool) -> bool:
    sujos = C.arquivos_sujos(RAIZ, _escopo(pasta))
    if sujos and not permitir:
        _msg("arquivos do escopo com alterações não commitadas (a auditoria precisa de um commit estável):")
        for s in sujos:
            print(f"  - {s}")
        return False
    return True


def _branch(slug: str) -> Optional[str]:
    alvo = f"melhoria/{slug}"
    atual = subprocess.run(["git", "branch", "--show-current"], cwd=RAIZ, capture_output=True, text=True).stdout.strip()
    if atual == alvo:
        return alvo
    existe = subprocess.run(["git", "rev-parse", "--verify", "--quiet", alvo], cwd=RAIZ, capture_output=True).returncode == 0
    res = subprocess.run(["git", "switch", alvo] if existe else ["git", "switch", "-c", alvo], cwd=RAIZ, capture_output=True, text=True)
    if res.returncode != 0:
        _msg(f"falha ao trocar para a branch {alvo}: {res.stderr.strip()}")
        return None
    return alvo


# --------------------------------------------------------------------------- Fase 0

def cmd_rotas(_: argparse.Namespace) -> int:
    for slug, arq in N.listar_rotas():
        print(f"{slug:<28} {arq}")
    return 0


def cmd_init(a: argparse.Namespace) -> int:
    res = N.resolver_rota(a.rota)
    if not res.primarios:
        _msg(f"rota '{a.rota}' (normalizada '{res.normalizada}') não resolve para nenhum arquivo.")
        _msg("rotas disponíveis: python scripts/melhoria/app_melhoria.py rotas")
        return 1
    pasta = _pasta(res.slug)
    if (pasta / N.ARQ_ACHADOS).is_file() and not C.eh_pipeline(pasta) and not a.forcar:
        _msg(f"{N.rel(pasta)} está no layout legado (relatórios na raiz). Use --forcar para iniciar o pipeline em fases.")
        return 1
    if C.eh_pipeline(pasta) and not a.forcar:
        _msg(f"pipeline já iniciado em {N.rel(pasta)} (status: app_melhoria.py status {res.slug})")
        return 0
    ctx = N.coletar_contexto(res, profundidade=a.profundidade)
    branch = None if a.sem_branch else _branch(res.slug)
    if not a.sem_branch and branch is None:
        return 1
    pasta.mkdir(parents=True, exist_ok=True)
    (pasta / N.ARQ_CONTEXTO).write_text(json.dumps(ctx, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (pasta / N.ARQ_CONTEXTO_MD).write_text(N.renderizar_contexto_md(ctx), encoding="utf-8")
    C.salvar(pasta, C.novo_estado(ctx, branch))
    _msg(f"Fase 0 ok: {N.rel(pasta)} · slug={res.slug} · commit={ctx['commit']} · branch={branch or '—'} · "
         f"arquivos={len(ctx['arquivos'])} testes={len(ctx['testes_relacionados'])}")
    _msg(f"próximo: app_melhoria.py ciclo {res.slug}")
    return 0


# --------------------------------------------------------------------------- Fase 01

def cmd_ciclo(a: argparse.Namespace) -> int:
    slug = _slug_de(a.rota)
    estado = _estado(slug)
    if estado is None:
        return 1
    pasta = _pasta(slug)
    if estado["ciclos"]:
        ult = estado["ciclos"][-1]
        if ult.get("decisao") is None:
            _msg(f"ciclo {ult['nn']:02d} sem decisão (rode: plano {slug} --ciclo {ult['nn']:02d})")
            return 1
        if ult["decisao"] == "encerrar":
            _msg(f"loop encerrado no ciclo {ult['nn']:02d}; siga para a Fase 02 (melhorias {slug})")
            return 1
        if not ult.get("commit_correcao"):
            _msg(f"ciclo {ult['nn']:02d} não registrado (rode: registrar {slug} --ciclo {ult['nn']:02d})")
            return 1
    nn = len(estado["ciclos"]) + 1
    if nn > C.MAX_CICLOS:
        _msg(f"limite de {C.MAX_CICLOS} ciclos atingido; siga para a Fase 02 (melhorias {slug})")
        return 1
    if not _exigir_limpo(pasta, a.permitir_sujo):
        return 1
    res = N.resolver_rota(estado["rota"])
    ctx = N.coletar_contexto(res)
    (pasta / N.ARQ_CONTEXTO).write_text(json.dumps(ctx, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (pasta / N.ARQ_CONTEXTO_MD).write_text(N.renderizar_contexto_md(ctx), encoding="utf-8")
    sub = pasta / C.dir_ciclo(slug, nn)
    sub.mkdir(parents=True, exist_ok=True)
    anterior = ""
    if nn > 1:
        d = C.dir_ciclo(slug, nn - 1)
        anterior = f" · Ciclo anterior: [{C.arq_correcoes(nn - 1)}](../{d}/{C.arq_correcoes(nn - 1)})"
    texto = C._instanciar("RELATORIO-NN-ACHADOS.md", ctx, ctx["commit"], {"{{NN}}": f"{nn:02d}", "{{ANTERIOR}}": anterior}, RAIZ)
    (sub / C.arq_achados(nn)).write_text(texto, encoding="utf-8")
    estado["ciclos"].append({"nn": nn, "commit": ctx["commit"], "decisao": None, "commit_correcao": None})
    C.salvar(pasta, estado)
    _msg(f"ciclo {nn:02d} criado: {N.rel(sub / C.arq_achados(nn))} · commit auditado={ctx['commit']}")
    return 0


def _alvo(a: argparse.Namespace) -> Optional[tuple]:
    if a.melhorias == (a.ciclo is not None):
        _msg("informe exatamente um: --ciclo NN ou --melhorias")
        return None
    return ("melhorias", None) if a.melhorias else ("ciclo", int(a.ciclo))


def _sub(pasta: Path, slug: str, alvo: str, nn: Optional[int]) -> Path:
    return pasta / (C.dir_ciclo(slug, nn) if alvo == "ciclo" else C.dir_melhorias(slug))


def cmd_plano(a: argparse.Namespace) -> int:
    slug = _slug_de(a.rota)
    estado, alvo = _estado(slug), _alvo(a)
    if estado is None or alvo is None:
        return 1
    pasta = _pasta(slug)
    tipo, nn = alvo
    if tipo == "ciclo":
        try:
            c = C._ciclo(estado, nn)
        except ValueError as exc:
            _msg(str(exc))
            return 1
        texto = N.ler(pasta / C.dir_ciclo(slug, nn) / C.arq_achados(nn))
        e, itens = C._validar_no_commit(texto, RAIZ, c["commit"], ("Onde",), lambda r: N.validar_achados(texto, r, commit=c["commit"]))
        if e:
            _msg("relatório de achados reprovado; corrija antes de planejar:")
            for x in e:
                print(f"  - {x}")
            return 1
        c["decisao"] = C.decidir(itens, nn)
        C.salvar(pasta, estado)
        if c["decisao"] == "encerrar":
            _msg(f"DECISÃO ciclo {nn:02d}: ENCERRAR ({len(itens)} achados, nenhum Crítico/Alto nem regressão). "
                 f"Próximo: melhorias {slug}")
            return 0
        _msg(f"DECISÃO ciclo {nn:02d}: CORRIGIR ({len(itens)} achados)")
    else:
        if estado.get("melhorias") is None:
            _msg(f"Fase 02 não iniciada (rode: melhorias {slug})")
            return 1
    sub = _sub(pasta, slug, tipo, nn)
    (sub / C.ARQ_PLANO).write_text(C.renderizar_plano(pasta, RAIZ, tipo, nn), encoding="utf-8")
    n = C.ler_n_tickets(sub / C.ARQ_PLANO)
    _msg(f"plano: {N.rel(sub / C.ARQ_PLANO)} · {n} tickets")
    return 0


def cmd_evoluir(a: argparse.Namespace) -> int:
    slug = _slug_de(a.rota)
    estado, alvo = _estado(slug), _alvo(a)
    if estado is None or alvo is None:
        return 1
    sub = _sub(_pasta(slug), slug, *alvo)
    plano = sub / C.ARQ_PLANO
    if not plano.is_file():
        _msg(f"{N.rel(plano)} ausente (rode: plano)")
        return 1
    if C.ler_n_tickets(plano) == 0:
        _msg("plano sem tickets: nada a evoluir; siga para registrar")
        return 0
    compilador = RAIZ / "scripts" / "compilador_plano_evolucao.py"
    eco = RAIZ / "ecossistema.py"
    if not compilador.is_file() or not eco.is_file():
        _msg("pipeline de evolução ausente (scripts/compilador_plano_evolucao.py / ecossistema.py)")
        return 1
    tipo, nn = alvo
    etapa = estado["melhorias"] if tipo == "melhorias" else C._ciclo(estado, nn)
    if tipo == "melhorias" or nn in C.CICLOS_COM_PAUSA:
        erros = C.erros_aprovacao(etapa or {}, sub)
        if erros:
            _msg(f"pausa obrigatória: {erros[0]}")
            _msg(f"o usuário aprova com: python scripts/melhoria/app_melhoria.py aprovar {slug} "
                 f"{'--melhorias' if tipo == 'melhorias' else f'--ciclo {nn:02d}'}")
            return 1
    if not a.aprovar:
        pendentes = C.pendencias_git(RAIZ, [N.rel(sub), *C.FERRAMENTAL])
        if pendentes:
            _msg("a worktree de evolução nasce do commit; commite antes (app_melhoria.py commit):")
            for p in pendentes:
                print(f"  - {p}")
            return 1
    manifesto = sub / "PLANO-EVOLUCAO.json"
    if subprocess.run([sys.executable, str(compilador), "--plano", N.rel(plano), "--out", N.rel(manifesto)], cwd=RAIZ).returncode != 0:
        return 1
    cmd = [sys.executable, str(eco), "evolucao", "--manifest", N.rel(manifesto)] + (["--aprovar"] if a.aprovar else [])
    return subprocess.run(cmd, cwd=RAIZ).returncode


def cmd_registrar(a: argparse.Namespace) -> int:
    slug = _slug_de(a.rota)
    estado, alvo = _estado(slug), _alvo(a)
    if estado is None or alvo is None:
        return 1
    pasta = _pasta(slug)
    tipo, nn = alvo
    sub = _sub(pasta, slug, tipo, nn)
    if tipo == "ciclo":
        c = C._ciclo(estado, nn)
        if c.get("decisao") != "corrigir":
            _msg(f"ciclo {nn:02d} não tem decisão CORRIGIR")
            return 1
        itens = N.parse_itens(N.ler(sub / C.arq_achados(nn)))
    else:
        if estado.get("melhorias") is None:
            _msg(f"Fase 02 não iniciada (rode: melhorias {slug})")
            return 1
        itens = N.parse_itens(N.ler(sub / C.ARQ_MELHORIAS_CICLO))
    etapa = estado["melhorias"] if tipo == "melhorias" else C._ciclo(estado, nn)
    if tipo == "melhorias" or nn in C.CICLOS_COM_PAUSA:
        pend = C.erros_aprovacao(etapa, sub)
        if pend:
            _msg(f"pausa obrigatória: {pend[0]}")
            return 1
    erros = C.erros_registro(sub, itens, RAIZ, tipo)
    if erros:
        _msg("handoffs incompletos:")
        for e in erros:
            print(f"  - {e}")
        if any("handoff ausente" in e for e in erros):
            _msg("os handoffs só chegam à branch atual depois do merge: app_melhoria.py evoluir ... --aprovar")
        return 1
    hs = C._handoffs(sub, itens)
    if tipo == "ciclo":
        c["commit_correcao"] = N.commit_atual()
        C.salvar(pasta, estado)
        destino = sub / C.arq_correcoes(nn)
        destino.write_text(C.renderizar_correcoes(estado, nn, itens, hs), encoding="utf-8")
        prox = "ciclo" if nn < C.MAX_CICLOS else "melhorias"
        _msg(f"registrado: {N.rel(destino)} · próximo: {prox} {slug}")
    else:
        estado["melhorias"]["commit_implementacao"] = N.commit_atual()
        C.salvar(pasta, estado)
        destino = sub / C.ARQ_IMPLEMENTACOES
        destino.write_text(C.renderizar_implementacoes(estado, itens, hs), encoding="utf-8")
        _msg(f"registrado: {N.rel(destino)} · próximo: final {slug}")
    return 0


def cmd_aprovar(a: argparse.Namespace) -> int:
    """Pausa obrigatória: registra a aprovação humana presa ao hash do plano aprovado."""
    slug = _slug_de(a.rota)
    estado, alvo = _estado(slug), _alvo(a)
    if estado is None or alvo is None:
        return 1
    pasta = _pasta(slug)
    tipo, nn = alvo
    sub = _sub(pasta, slug, tipo, nn)
    etapa = estado["melhorias"] if tipo == "melhorias" else C._ciclo(estado, nn)
    if not (sub / C.ARQ_PLANO).is_file() or etapa is None:
        _msg(f"sem {C.ARQ_PLANO} para aprovar (rode: plano)")
        return 1
    _msg(f"{N.rel(sub / C.ARQ_PLANO)}: {C.ler_n_tickets(sub / C.ARQ_PLANO)} tickets a evoluir")
    if sys.stdin.isatty() and a.confirmo is None:
        modo, resposta = "interativo", input(f"[app-melhoria] digite '{slug}' para aprovar: ").strip()
    else:
        modo, resposta = "flag", (a.confirmo or "")
    if resposta != slug:
        _msg(f"aprovação recusada: confirmação '{resposta}' difere de '{slug}' (use --confirmo {slug})")
        return 1
    por = subprocess.run(["git", "config", "user.name"], cwd=RAIZ, capture_output=True, text=True).stdout.strip() or "desconhecido"
    etapa["aprovacao"] = C.aprovacao(sub, por, modo)
    C.salvar(pasta, estado)
    _msg(f"aprovado por {por} ({modo}) · plano sha256={etapa['aprovacao']['plano_sha256'][:12]}")
    return 0


def cmd_migrar(a: argparse.Namespace) -> int:
    slug = _slug_de(a.rota)
    pasta = _pasta(slug)
    if C.eh_pipeline(pasta):
        _msg(f"{N.rel(pasta)} já está no layout em fases")
        return 0
    if not (pasta / N.ARQ_ACHADOS).is_file() or not (pasta / N.ARQ_CONTEXTO).is_file():
        _msg(f"{N.rel(pasta)} não tem layout legado para migrar")
        return 1
    C.migrar_legado(pasta)
    erros = C.validar_pipeline(pasta, RAIZ)
    for e in erros:
        print(f"[G_MELHORIA_ROTA] {e}")
    _msg(f"migrado: {C.dir_ciclo(slug, 1)}/{C.arq_achados(1)} · propostas antigas em {C.DIR_LEGADO}/ · "
         f"próximo: plano {slug} --ciclo 01")
    return 0 if not erros else 1


# --------------------------------------------------------------------------- Fase 02

def cmd_melhorias(a: argparse.Namespace) -> int:
    slug = _slug_de(a.rota)
    estado = _estado(slug)
    if estado is None:
        return 1
    pasta = _pasta(slug)
    fechada, motivo = C.fase01_fechada(estado)
    if not fechada:
        _msg(f"Fase 01 aberta: {motivo}")
        return 1
    if estado.get("melhorias") is not None:
        _msg(f"Fase 02 já iniciada: {C.dir_melhorias(slug)}/")
        return 0
    if not _exigir_limpo(pasta, a.permitir_sujo):
        return 1
    ctx = json.loads(N.ler(pasta / N.ARQ_CONTEXTO))
    commit = N.commit_atual()
    achados = " · ".join(
        f"[{C.arq_achados(c['nn'])}](../{C.dir_ciclo(slug, c['nn'])}/{C.arq_achados(c['nn'])})" for c in estado["ciclos"]
    )
    sub = pasta / C.dir_melhorias(slug)
    sub.mkdir(parents=True, exist_ok=True)
    (sub / C.ARQ_MELHORIAS_CICLO).write_text(C._instanciar("RELATORIO-MELHORIAS.md", ctx, commit, {"{{ACHADOS}}": achados}, RAIZ), encoding="utf-8")
    estado["melhorias"] = {"commit": commit, "commit_implementacao": None}
    C.salvar(pasta, estado)
    _msg(f"Fase 02 criada: {N.rel(sub / C.ARQ_MELHORIAS_CICLO)} · commit auditado={commit}")
    return 0


# --------------------------------------------------------------------------- Fase 03

def cmd_final(a: argparse.Namespace) -> int:
    slug = _slug_de(a.rota)
    estado = _estado(slug)
    if estado is None:
        return 1
    pasta = _pasta(slug)
    if not (estado.get("melhorias") or {}).get("commit_implementacao"):
        _msg(f"Fase 02 não registrada (rode: registrar {slug} --melhorias)")
        return 1
    head = N.commit_atual()
    diff = subprocess.run(["git", "diff", "--shortstat", f"{estado['commit_base']}..{head}"], cwd=RAIZ, capture_output=True, text=True)
    estado["final"] = {
        "commit": head,
        "diffstat": diff.stdout.strip() or "sem diferença",
        "testes_antes": C.contar_testes(RAIZ, estado["commit_base"]),
        "testes_depois": C.contar_testes(RAIZ, head),
    }
    C.salvar(pasta, estado)
    sub = pasta / C.dir_relatorio(slug)
    sub.mkdir(parents=True, exist_ok=True)
    destino = sub / C.ARQ_FINAL
    gerado = C.renderizar_final_gerado(pasta, estado)
    if destino.is_file() and C.extrair_gerado(N.ler(destino)) is not None:
        texto = N.ler(destino).replace(C.extrair_gerado(N.ler(destino)), gerado, 1)
    else:
        ctx = json.loads(N.ler(pasta / N.ARQ_CONTEXTO))
        texto = C._instanciar("RELATORIO-FINAL.md", ctx, head, {"{{GERADO}}": gerado}, RAIZ)
    destino.write_text(texto, encoding="utf-8")
    _msg(f"relatório final: {N.rel(destino)} · escreva as seções de valor agregado e rode: concluir {slug}")
    return 0


def cmd_concluir(a: argparse.Namespace) -> int:
    slug = _slug_de(a.rota)
    estado = _estado(slug)
    if estado is None:
        return 1
    pasta = _pasta(slug)
    erros = C.validar_pipeline(pasta, RAIZ)
    if not estado.get("final"):
        erros.append(f"Fase 03 não gerada (rode: final {slug})")
    if erros:
        for e in erros:
            print(f"[G_MELHORIA_ROTA] {e}")
        return 1
    print("CICLO FINALIZADO!")
    print(f"-> {N.rel(pasta)}")
    return 0


# --------------------------------------------------------------------------- Apoio

def cmd_resumo(a: argparse.Namespace) -> int:
    pasta = _pasta(_slug_de(a.rota))
    if C.eh_pipeline(pasta):
        estado = C.carregar(pasta)
        slug = estado["slug"]
        alvos = [(pasta / C.dir_ciclo(slug, c["nn"]) / C.arq_achados(c["nn"]), "achados") for c in estado["ciclos"]]
        if estado.get("melhorias") is not None:
            alvos.append((pasta / C.dir_melhorias(slug) / C.ARQ_MELHORIAS_CICLO, "melhorias"))
    else:
        alvos = [(pasta / N.ARQ_ACHADOS, "achados"), (pasta / N.ARQ_MELHORIAS, "melhorias")]
    for arq, tipo in alvos:
        if not arq.is_file():
            _msg(f"ausente: {N.rel(arq)}")
            return 1
        texto = N.ler(arq)
        itens = N.parse_itens(texto)
        try:
            novo = N.aplicar_resumo(texto, N.renderizar_resumo(itens, tipo))
        except ValueError as exc:
            _msg(f"{arq.name}: {exc}")
            return 1
        if novo != texto:
            arq.write_text(novo, encoding="utf-8")
        _msg(f"resumo {N.rel(arq)}: {len(itens)} itens")
    return 0


def cmd_status(a: argparse.Namespace) -> int:
    pasta = _pasta(_slug_de(a.rota))
    arq_ctx = pasta / N.ARQ_CONTEXTO
    if not arq_ctx.is_file():
        _msg(f"sem contexto em {N.rel(pasta)}")
        return 1
    ctx = json.loads(N.ler(arq_ctx))
    obsoletos = [p for p, info in ctx["arquivos"].items() if not (RAIZ / p).is_file() or N.sha256(RAIZ / p) != info["sha256"]]
    _msg(f"commit do contexto={ctx['commit']} atual={N.commit_atual()}")
    for p in obsoletos:
        _msg(f"OBSOLETO: {p}")
    if C.eh_pipeline(pasta):
        estado = C.carregar(pasta)
        for c in estado["ciclos"]:
            _msg(f"ciclo {c['nn']:02d}: commit={c['commit']} decisão={c.get('decisao') or '—'} registrado={c.get('commit_correcao') or '—'}")
        fechada, motivo = C.fase01_fechada(estado)
        _msg(f"Fase 01: {'fechada' if fechada else 'aberta'} ({motivo})")
        m = estado.get("melhorias")
        _msg(f"Fase 02: {'—' if m is None else ('registrada' if m.get('commit_implementacao') else 'em andamento')}")
        _msg(f"Fase 03: {'gerada' if estado.get('final') else '—'}")
    erros = N.validar_pasta(pasta)
    for e in erros:
        print(f"[G_MELHORIA_ROTA] {e}")
    _msg(f"guarda: {'APROVADO' if not erros else 'REPROVADO'} · obsoletos: {len(obsoletos)}")
    return 0 if not erros else 1


def cmd_commit(a: argparse.Namespace) -> int:
    pasta = _pasta(_slug_de(a.rota))
    alvo = N.rel(pasta)
    if subprocess.run(["git", "add", "--", alvo], cwd=RAIZ).returncode != 0:
        return 1
    return subprocess.run(["git", "commit", "-m", a.mensagem, "--", alvo], cwd=RAIZ).returncode


def main(argv: List[str]) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(prog="app_melhoria")
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("rotas").set_defaults(fn=cmd_rotas)
    pi = sub.add_parser("init")
    pi.add_argument("rota")
    pi.add_argument("--profundidade", type=int, default=2)
    pi.add_argument("--forcar", action="store_true")
    pi.add_argument("--sem-branch", action="store_true")
    pi.set_defaults(fn=cmd_init)
    for nome, fn in (("ciclo", cmd_ciclo), ("melhorias", cmd_melhorias)):
        ps = sub.add_parser(nome)
        ps.add_argument("rota")
        ps.add_argument("--permitir-sujo", action="store_true")
        ps.set_defaults(fn=fn)
    for nome, fn in (("plano", cmd_plano), ("aprovar", cmd_aprovar), ("evoluir", cmd_evoluir), ("registrar", cmd_registrar)):
        ps = sub.add_parser(nome)
        ps.add_argument("rota")
        ps.add_argument("--ciclo")
        ps.add_argument("--melhorias", action="store_true")
        if nome == "evoluir":
            ps.add_argument("--aprovar", action="store_true")
        if nome == "aprovar":
            ps.add_argument("--confirmo")
        ps.set_defaults(fn=fn)
    for nome, fn in (("migrar", cmd_migrar), ("final", cmd_final), ("concluir", cmd_concluir), ("resumo", cmd_resumo), ("status", cmd_status)):
        ps = sub.add_parser(nome)
        ps.add_argument("rota")
        ps.set_defaults(fn=fn)
    pc = sub.add_parser("commit")
    pc.add_argument("rota")
    pc.add_argument("--mensagem", required=True)
    pc.set_defaults(fn=cmd_commit)
    a = p.parse_args(argv)
    return 0 if a.fn(a) == 0 else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
