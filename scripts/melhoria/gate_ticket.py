#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
APP-MELHORIA — GATE DE FASE POR TICKET (roda dentro da worktree de evolução)
=============================================================================
A worktree efêmera nasce do commit e não tem node_modules (git-ignorado). Este
gate liga node_modules da worktree ao do repositório principal (junction no
Windows, symlink no POSIX) e roda, em ordem, a suíte TypeScript e a Python:

  1. npm test                               (tsx --test: testes da app)
  2. python -m pytest -q -p no:cacheprovider tests   (guardas e scripts)

Uso:  python scripts/melhoria/gate_ticket.py
Saída: exit 0 = as duas suítes passaram ; exit 1 = alguma falhou.
=============================================================================
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path
from typing import List, Optional

SUITES: List[List[str]] = [
    ["npm", "test"],
    [sys.executable, "-m", "pytest", "-q", "-p", "no:cacheprovider", "tests"],
]


def raiz_principal(cwd: Path) -> Optional[Path]:
    """Raiz do checkout principal (o dono de .git), vista de dentro de uma worktree."""
    res = subprocess.run(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"],
                         cwd=cwd, capture_output=True, text=True)
    if res.returncode != 0:
        return None
    return Path(res.stdout.strip()).parent


def garantir_node_modules(cwd: Path, principal: Optional[Path]) -> str:
    alvo = cwd / "node_modules"
    if alvo.exists():
        return "presente"
    if principal is None or principal.resolve() == cwd.resolve() or not (principal / "node_modules").is_dir():
        return "ausente"
    origem = principal / "node_modules"
    if os.name == "nt":
        import _winapi  # junction não exige privilégio de administrador
        _winapi.CreateJunction(str(origem), str(alvo))
    else:
        os.symlink(origem, alvo, target_is_directory=True)
    return "ligado"


def rodar(cwd: Path) -> int:
    estado = garantir_node_modules(cwd, raiz_principal(cwd))
    print(f"[gate_ticket] node_modules: {estado}")
    for cmd in SUITES:
        exe = shutil.which(cmd[0]) or cmd[0]
        print(f"[gate_ticket] {' '.join(cmd)}")
        if subprocess.run([exe, *cmd[1:]], cwd=cwd).returncode != 0:
            print(f"[gate_ticket] REPROVADO em: {' '.join(cmd)}")
            return 1
    print("[gate_ticket] APROVADO")
    return 0


if __name__ == "__main__":
    sys.exit(rodar(Path.cwd()))
