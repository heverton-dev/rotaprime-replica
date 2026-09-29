#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
ECOSSISTEMA AIDD — QUALITY GATE: G_MELHORIA_ROTA (/app-melhoria)
=============================================================================
Valida deterministicamente os relatórios de auditoria por rota em
docs/melhorias/<slug>/ (pastas que contêm CONTEXTO.json):

  1. CONTEXTO.json presente, slug coerente com a pasta.
  2. RELATORIO-01-ACHADOS.md e RELATORIO-02-MELHORIAS.md presentes, sem
     placeholders (<preencher>, {{...}}) e com o Commit do contexto no cabeçalho.
  3. Achados A-NNN sequenciais; Tipo/Severidade no domínio; 'Onde' aponta
     arquivo/diretório existente e linha dentro do arquivo; Erro/Bug/Falha
     exigem Evidência literal presente a ±3 linhas do 'Onde'; plano numerado
     com passo de verificação.
  4. Propostas M-NNN sequenciais; Tipo/Prioridade/Esforço no domínio;
     'Ancoragem' existente; 'Relacionado' só cita A-NNN existentes; plano com
     ≥ 2 fases sequenciais, cada uma com tarefa e 'Aceite:'.
  5. Bloco RESUMO idêntico ao recalculado a partir dos itens.

Uso:
  python gates/G_MELHORIA_ROTA.py [REPO_ROOT]        # todas as pastas de rota
  python gates/G_MELHORIA_ROTA.py --rota <slug|rota>  # uma rota

Saída:
  exit 0 = APROVADO (ou nenhuma pasta de rota para validar).
  exit 1 = REPROVADO.
=============================================================================
"""

import os
import sys
from pathlib import Path
from typing import List

RAIZ_PADRAO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ_PADRAO / "scripts" / "melhoria"))
import nucleo as N  # noqa: E402


def pastas_de_rota(raiz: Path) -> List[Path]:
    base = raiz / N.DIR_MELHORIAS
    if not base.is_dir():
        return []
    return sorted(p for p in base.iterdir() if p.is_dir() and (p / N.ARQ_CONTEXTO).is_file())


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    args = sys.argv[1:]
    raiz = RAIZ_PADRAO
    alvo = None
    if "--rota" in args:
        i = args.index("--rota")
        if i + 1 >= len(args):
            print("[G_MELHORIA_ROTA] --rota exige um valor")
            return 1
        alvo = args[i + 1]
        del args[i: i + 2]
    if args and os.path.isdir(args[0]):
        raiz = Path(args[0]).resolve()

    if alvo is not None:
        slug = alvo if (raiz / N.DIR_MELHORIAS / alvo).is_dir() else N.slug_rota(alvo)
        pastas = [raiz / N.DIR_MELHORIAS / slug]
        if not pastas[0].is_dir():
            print(f"[G_MELHORIA_ROTA] pasta inexistente: {N.DIR_MELHORIAS.as_posix()}/{slug}")
            return 1
    else:
        pastas = pastas_de_rota(raiz)
        if not pastas:
            print("[G_MELHORIA_ROTA] nenhuma pasta de rota com CONTEXTO.json — nada a validar.")
            return 0

    total = 0
    for pasta in pastas:
        erros = N.validar_pasta(pasta, raiz)
        total += len(erros)
        estado = "APROVADO" if not erros else f"REPROVADO ({len(erros)})"
        print(f"[G_MELHORIA_ROTA] {pasta.name}: {estado}")
        for e in erros:
            print(f"  - {e}")
    return 0 if total == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
