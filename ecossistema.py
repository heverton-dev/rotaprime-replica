#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
ROTAPRIME-REPLICA — CLI Unificada do Ecossistema AIDD
=============================================================================
Ponto de entrada operacional para comandos de evolução, auditoria e governança.
"""
import argparse
import os
import subprocess
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent

def run_command(cmd, cwd=None, env=None):
    merged_env = os.environ.copy()
    if env:
        merged_env.update(env)
    res = subprocess.run(cmd, cwd=cwd or str(ROOT_DIR), env=merged_env)
    return res.returncode

def cmd_evolucao(args):
    """Motor sequencial do Pipeline de Evolução Técnica a partir do Plano de Evolução."""
    manifest_val = None
    extra_args = []
    
    i = 0
    while i < len(args):
        arg = args[i]
        if arg == "--manifest" and i + 1 < len(args):
            manifest_val = args[i + 1]
            i += 2
            continue
        elif arg == "--aprovar":
            extra_args.append("--aprovar")
            i += 1
            continue
        elif not arg.startswith("-") and manifest_val is None:
            tool_name = arg
            from scripts.scaffold_auditoria import ciclo_vigente
            pasta_tool = ROOT_DIR / "docs" / "auditoria" / tool_name
            pasta_plano = ciclo_vigente(pasta_tool) or pasta_tool
            candidato = pasta_plano / "PLANO-EVOLUCAO.json"
            if candidato.exists():
                manifest_val = str(candidato)
            else:
                md_candidato = pasta_plano / "PLANO-EVOLUCAO.md"
                if md_candidato.exists():
                    print(f"[AUTO] Compilando {md_candidato.name} para {candidato.name}...")
                    try:
                        from scripts.compilador_plano_evolucao import compilar_plano_evolucao
                        config_usuario = ROOT_DIR / "docs" / "auditoria" / "CONFIG-EXECUCAO-USUARIO.json"
                        compilar_plano_evolucao(md_candidato, config_usuario)
                        manifest_val = str(candidato)
                    except Exception as erro:
                        print(f"[ERRO ao compilar plano]: {erro}")
                        return 1
                else:
                    print(f"[ERRO] Plano de evolução não encontrado em '{pasta_plano.as_posix()}/'.")
                    return 1
            i += 1
            continue
        i += 1

    if not manifest_val:
        # Tenta descobrir automaticamente no diretório de auditoria do próprio projeto
        from scripts.scaffold_auditoria import ciclo_vigente
        pasta_tool = ROOT_DIR / "docs" / "auditoria" / "rotaprime-replica"
        if pasta_tool.exists():
            pasta_plano = ciclo_vigente(pasta_tool) or pasta_tool
            candidato = pasta_plano / "PLANO-EVOLUCAO.json"
            if candidato.exists():
                manifest_val = str(candidato)
                print(f"[AUTO] Detectado plano de evolução do projeto: {candidato.relative_to(ROOT_DIR)}")

    if not manifest_val:
        print("Uso: python ecossistema.py evolucao [ferramenta] [--manifest <caminho.json>] [--aprovar]")
        return 1

    cmd = [
        sys.executable,
        "-u",
        str(ROOT_DIR / "scripts" / "orquestrador_4f.py"),
        "--manifest", str(manifest_val)
    ] + extra_args
    return run_command(cmd)

def cmd_audit_4f(args):
    """Executa o pipeline linear de auditoria 4F (Inspetor, Arquiteto, Construtor, Retorno)."""
    manifest_val = None
    extra_args = []
    i = 0
    while i < len(args):
        if args[i] == "--manifest" and i + 1 < len(args):
            manifest_val = args[i + 1]
            i += 2
        elif args[i] == "--aprovar":
            extra_args.append("--aprovar")
            i += 1
        else:
            i += 1
    if not manifest_val:
        print("Uso: python ecossistema.py audit-4f --manifest <MANIFESTO-4F.json> [--aprovar]")
        return 1
    cmd = [
        sys.executable,
        "-u",
        str(ROOT_DIR / "scripts" / "orquestrador_4f.py"),
        "--manifest", str(manifest_val)
    ] + extra_args
    return run_command(cmd)

def cmd_audit(args):
    """Executa a bateria de Quality Gates locais em gates/."""
    print("=" * 70)
    print(" [AUDIT] Executando Quality Gates de rotaprime-replica...")
    print("=" * 70)
    pasta_gates = ROOT_DIR / "gates"
    if not pasta_gates.exists():
        print(f"[AVISO] Pasta {pasta_gates} não encontrada.")
        return 0

    scripts_gates = sorted(list(pasta_gates.glob("G_*.py")))
    if not scripts_gates:
        print("[AVISO] Nenhum gate G_*.py encontrado em gates/.")
        return 0

    falhas = []
    sucessos = 0
    for gate in scripts_gates:
        print(f"\n>> Executando {gate.name}...")
        codigo = run_command([sys.executable, str(gate)] + args)
        if codigo != 0:
            falhas.append(gate.name)
        else:
            sucessos += 1

    print("\n" + "=" * 70)
    print(f" [RESULTADO DA AUDITORIA] {sucessos} aprovados, {len(falhas)} reprovados")
    print("=" * 70)
    if falhas:
        print("Portões reprovados:")
        for f in falhas:
            print(f" - {f}")
        return 1
    print("[SUCESSO] Todos os Quality Gates locais foram aprovados com sucesso!")
    return 0

def cmd_melhoria(args):
    """Executa o utilitário de análise profunda de melhoria."""
    script_melhoria = ROOT_DIR / "scripts" / "melhoria" / "app_melhoria.py"
    if not script_melhoria.exists():
        print(f"[ERRO] Script {script_melhoria} não encontrado.")
        return 1
    return run_command([sys.executable, str(script_melhoria)] + args)

def cmd_help():
    print("=" * 70)
    print(" ROTAPRIME-REPLICA — CLI DO ECOSSISTEMA AIDD")
    print("=" * 70)
    print("Comandos disponíveis:")
    print("  evolucao [ferramenta] [--manifest <json>] [--aprovar]")
    print("      Executa o Pipeline de Evolução Técnica ticket por ticket em worktrees.")
    print("  audit-4f --manifest <json> [--aprovar]")
    print("      Executa o Pipeline Linear de Auditoria 4F.")
    print("  audit")
    print("      Executa todos os Quality Gates locais da pasta gates/.")
    print("  melhoria [args]")
    print("      Executa o motor de diagnóstico de melhorias.")
    print("  help")
    print("      Exibe este menu de ajuda.")
    print("=" * 70)
    return 0

def main():
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help", "help"):
        return cmd_help()

    comando = sys.argv[1].lower()
    args = sys.argv[2:]

    roteador = {
        "evolucao": cmd_evolucao,
        "aidd-evolucao": cmd_evolucao,
        "audit-4f": cmd_audit_4f,
        "aidd-audit-4f": cmd_audit_4f,
        "audit": cmd_audit,
        "melhoria": cmd_melhoria,
        "aidd-melhoria": cmd_melhoria,
    }

    if comando in roteador:
        return roteador[comando](args)

    print(f"[ERRO] Comando '{comando}' não reconhecido.")
    cmd_help()
    return 1

if __name__ == "__main__":
    sys.exit(main())
