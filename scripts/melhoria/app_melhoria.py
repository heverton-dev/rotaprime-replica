#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
APP-MELHORIA — MÁQUINA DETERMINÍSTICA (CLI)
=============================================================================
Uso:
  python scripts/melhoria/app_melhoria.py rotas
      Lista as rotas resolvíveis (slug -> arquivo).
  python scripts/melhoria/app_melhoria.py init <rota-alvo> [--profundidade N] [--forcar]
      Resolve a rota, cria docs/melhorias/<slug>/, grava CONTEXTO.json + CONTEXTO.md
      e instancia os templates dos relatórios (não sobrescreve sem --forcar).
  python scripts/melhoria/app_melhoria.py resumo <rota-alvo|slug>
      Recalcula o bloco RESUMO dos dois relatórios a partir dos itens.
  python scripts/melhoria/app_melhoria.py status <rota-alvo|slug>
      Mostra se o contexto está obsoleto (hash dos arquivos mudou) e roda o guarda.

Saída: exit 0 = sucesso ; exit 1 = falha.
=============================================================================
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import date
from pathlib import Path
from typing import List

sys.path.insert(0, str(Path(__file__).resolve().parent))
import nucleo as N  # noqa: E402


def _pasta(slug: str) -> Path:
    return N.RAIZ / N.DIR_MELHORIAS / slug


def _slug_de(alvo: str) -> str:
    if (N.RAIZ / N.DIR_MELHORIAS / alvo / N.ARQ_CONTEXTO).is_file():
        return alvo
    return N.slug_rota(alvo)


def _instanciar(template: str, ctx: dict) -> str:
    arquivos = "\n".join(f"- `{p}`" for p in ctx["primarios"] + ctx["layouts"])
    trocas = {
        "{{ROTA}}": str(ctx["rota"]),
        "{{SLUG}}": str(ctx["slug"]),
        "{{COMMIT}}": str(ctx["commit"]),
        "{{DATA}}": date.today().isoformat(),
        "{{ARQUIVOS}}": arquivos,
    }
    for k, v in trocas.items():
        template = template.replace(k, v)
    return template


def cmd_rotas(_: argparse.Namespace) -> int:
    for slug, arq in N.listar_rotas():
        print(f"{slug:<28} {arq}")
    return 0


def cmd_init(a: argparse.Namespace) -> int:
    res = N.resolver_rota(a.rota)
    if not res.primarios:
        print(f"[app-melhoria] rota '{a.rota}' (normalizada '{res.normalizada}') não resolve para nenhum arquivo.")
        print("[app-melhoria] rotas disponíveis: python scripts/melhoria/app_melhoria.py rotas")
        return 1
    ctx = N.coletar_contexto(res, profundidade=a.profundidade)
    pasta = _pasta(res.slug)
    pasta.mkdir(parents=True, exist_ok=True)
    (pasta / N.ARQ_CONTEXTO).write_text(json.dumps(ctx, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (pasta / N.ARQ_CONTEXTO_MD).write_text(N.renderizar_contexto_md(ctx), encoding="utf-8")
    for nome in (N.ARQ_ACHADOS, N.ARQ_MELHORIAS):
        destino = pasta / nome
        if destino.exists() and not a.forcar:
            print(f"[app-melhoria] mantido (já existe): {N.rel(destino)}")
            continue
        tpl = N.ler(N.RAIZ / N.DIR_TEMPLATES / nome)
        destino.write_text(_instanciar(tpl, ctx), encoding="utf-8")
        print(f"[app-melhoria] criado: {N.rel(destino)}")
    arqs = ctx["arquivos"]
    print(f"[app-melhoria] slug={res.slug} commit={ctx['commit']} arquivos={len(arqs)} "
          f"primarios={len(res.primarios)} testes={len(ctx['testes_relacionados'])}")
    print(f"[app-melhoria] contexto: {N.rel(pasta / N.ARQ_CONTEXTO_MD)}")
    return 0


def cmd_resumo(a: argparse.Namespace) -> int:
    pasta = _pasta(_slug_de(a.rota))
    for nome, tipo in ((N.ARQ_ACHADOS, "achados"), (N.ARQ_MELHORIAS, "melhorias")):
        arq = pasta / nome
        if not arq.is_file():
            print(f"[app-melhoria] ausente: {N.rel(arq)}")
            return 1
        texto = N.ler(arq)
        itens = N.parse_itens(texto)
        try:
            novo = N.aplicar_resumo(texto, N.renderizar_resumo(itens, tipo))
        except ValueError as exc:
            print(f"[app-melhoria] {nome}: {exc}")
            return 1
        if novo != texto:
            arq.write_text(novo, encoding="utf-8")
        print(f"[app-melhoria] resumo {nome}: {len(itens)} itens")
    return 0


def cmd_status(a: argparse.Namespace) -> int:
    pasta = _pasta(_slug_de(a.rota))
    arq_ctx = pasta / N.ARQ_CONTEXTO
    if not arq_ctx.is_file():
        print(f"[app-melhoria] sem contexto em {N.rel(pasta)}")
        return 1
    ctx = json.loads(N.ler(arq_ctx))
    obsoletos = [
        p for p, info in ctx["arquivos"].items()
        if not (N.RAIZ / p).is_file() or N.sha256(N.RAIZ / p) != info["sha256"]
    ]
    print(f"[app-melhoria] commit do contexto={ctx['commit']} atual={N.commit_atual()}")
    for p in obsoletos:
        print(f"[app-melhoria] OBSOLETO: {p}")
    erros = N.validar_pasta(pasta)
    for e in erros:
        print(f"[G_MELHORIA_ROTA] {e}")
    print(f"[app-melhoria] guarda: {'APROVADO' if not erros else 'REPROVADO'} · obsoletos: {len(obsoletos)}")
    return 0 if not erros else 1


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
    pi.set_defaults(fn=cmd_init)
    for nome, fn in (("resumo", cmd_resumo), ("status", cmd_status)):
        ps = sub.add_parser(nome)
        ps.add_argument("rota")
        ps.set_defaults(fn=fn)
    a = p.parse_args(argv)
    return 0 if a.fn(a) == 0 else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
