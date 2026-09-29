#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
APP-MELHORIA — NÚCLEO DETERMINÍSTICO
=============================================================================
Funções puras compartilhadas pela máquina (scripts/melhoria/app_melhoria.py)
e pelo guarda (gates/G_MELHORIA_ROTA.py):

  - resolução de <rota-alvo> -> arquivos em src/routes (TanStack file routing)
  - slug canônico da pasta docs/melhorias/<slug>
  - coleta de contexto (grafo de imports local + sinais estáticos por linha)
  - parser e validador dos relatórios RELATORIO-01 / RELATORIO-02
  - renderização do bloco RESUMO (idempotente)

Sem LLM, sem rede, sem estado oculto: mesma entrada -> mesma saída.
=============================================================================
"""

from __future__ import annotations

import hashlib
import json
import re
import subprocess
from dataclasses import dataclass, field
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple

RAIZ = Path(__file__).resolve().parents[2]
DIR_ROTAS = Path("src/routes")
DIR_MELHORIAS = Path("docs/melhorias")
DIR_TEMPLATES = Path("scripts/melhoria/templates")
ARQ_CONTEXTO = "CONTEXTO.json"
ARQ_CONTEXTO_MD = "CONTEXTO.md"
ARQ_ACHADOS = "RELATORIO-01-ACHADOS.md"
ARQ_MELHORIAS = "RELATORIO-02-MELHORIAS.md"

RESUMO_INICIO = "<!-- RESUMO:INICIO -->"
RESUMO_FIM = "<!-- RESUMO:FIM -->"
PLACEHOLDERS = ("<preencher>", "{{")

TIPOS_ACHADO = ("Erro", "Bug", "Falha", "Gap")
SEVERIDADES = ("Crítica", "Alta", "Média", "Baixa")
TIPOS_MELHORIA = ("Melhoria", "Feature", "Expansão")
PRIORIDADES = ("Alta", "Média", "Baixa")
ESFORCOS = ("P", "M", "G")
TIPOS_EXIGEM_EVIDENCIA = ("Erro", "Bug", "Falha")

EXTENSOES = ("", ".ts", ".tsx", "/index.ts", "/index.tsx")
# Listados no contexto, mas não varridos nem seguidos (gerados ou biblioteca UI).
NAO_VARRER = (
    "src/components/ui/",
    "src/routeTree.gen.ts",
    "src/integrations/supabase/types.ts",
)
LIMITE_LOC_GRANDE = 400

SINAIS: Dict[str, str] = {
    "console": r"\bconsole\.(log|debug|warn|error|info)\(",
    "todo_fixme": r"\b(TODO|FIXME|HACK|XXX)\b",
    "tipo_any": r"(:\s*any\b|\bas\s+any\b|<any>)",
    "supressao_lint_ts": r"@ts-(ignore|expect-error|nocheck)|eslint-disable",
    "inner_html": r"dangerouslySetInnerHTML",
    "web_storage": r"\b(localStorage|sessionStorage)\b",
    "cor_hardcoded": r"#[0-9a-fA-F]{6}\b",
    "acesso_dados": r"\bsupabase\s*\.\s*(from|rpc|storage|functions|auth)\b",
    "clique_nao_semantico": r"<(div|span|li|td|tr)\b[^>]*\bonClick=",
    "img_sem_alt": r"<img\b(?![^>]*\balt=)",
    "dialogo_nativo": r"(?<![\w.])(alert|confirm|prompt)\(|window\.(alert|confirm|prompt)\(",
    "catch_vazio": r"catch\s*(\([^)]*\))?\s*\{\s*\}",
    "key_indice": r"key=\{\s*(i|idx|index)\s*\}",
    "use_effect": r"\buseEffect\(",
}
_SINAIS_RE = {k: re.compile(v) for k, v in SINAIS.items()}

OPCOES_ROTA = ("beforeLoad", "loader", "validateSearch", "errorComponent", "pendingComponent", "notFoundComponent", "head")

_RE_IMPORT = re.compile(r"""(?:\bfrom\s+|\bimport\s*\(\s*|^\s*import\s+)["']([^"']+)["']""", re.M)
_RE_CREATE_ROUTE = re.compile(r"""create(?:File)?Route\(\s*["']([^"']+)["']""")


# ---------------------------------------------------------------------------
# Utilidades
# ---------------------------------------------------------------------------

def ler(caminho: Path) -> str:
    return caminho.read_text(encoding="utf-8", errors="replace")


def rel(caminho: Path, raiz: Path = RAIZ) -> str:
    return caminho.resolve().relative_to(raiz.resolve()).as_posix()


def sha256(caminho: Path) -> str:
    return hashlib.sha256(caminho.read_bytes()).hexdigest()


def commit_atual(raiz: Path = RAIZ) -> str:
    try:
        saida = subprocess.run(
            ["git", "rev-parse", "--short", "HEAD"], cwd=raiz, capture_output=True, text=True, check=True
        )
        return saida.stdout.strip() or "sem-commit"
    except (OSError, subprocess.CalledProcessError):
        return "sem-commit"


# ---------------------------------------------------------------------------
# Resolução de rota
# ---------------------------------------------------------------------------

def normalizar_rota(rota: str) -> str:
    """'/rotas/:id' | 'rotas/$id' | 'rotas.$id' -> 'rotas.$id' ; '/' -> ''."""
    r = rota.strip().replace("\\", "/")
    # Git Bash (MSYS) converte "/custos" em "C:/Program Files/Git/custos": desfaz a conversão.
    msys = re.match(r"^[A-Za-z]:/.*?/Git/(.*)$", r)
    if msys:
        r = "/" + msys.group(1)
    r = re.sub(r"^src/routes/", "", r)
    r = re.sub(r"\.(tsx?|jsx?)$", "", r)
    r = r.strip("/")
    r = re.sub(r":(\w+)", r"$\1", r)
    r = re.sub(r"\{\$?(\w+)\}", r"$\1", r)
    partes = [p for p in re.split(r"[/.]", r) if p and not p.startswith("_")]
    return ".".join(partes)


def slug_rota(rota: str) -> str:
    n = normalizar_rota(rota)
    if n.endswith(".index"):
        n = n[: -len(".index")]
    if n in ("", "index"):
        return "raiz"
    s = n.replace("$", "").replace(".", "-")
    s = re.sub(r"[^a-zA-Z0-9-]", "-", s)
    return re.sub(r"-+", "-", s).strip("-").lower()


def chave_arquivo_rota(caminho_rel_rotas: str) -> Tuple[str, bool]:
    """Converte caminho relativo a src/routes em chave pontuada. Retorna (chave, eh_layout)."""
    sem_ext = re.sub(r"\.(tsx?|jsx?)$", "", caminho_rel_rotas).replace("[.]", "\u0000")
    partes = sem_ext.split("/")
    eh_layout = partes[-1] == "route"
    if eh_layout:
        partes = partes[:-1]
    segmentos: List[str] = []
    for p in partes:
        for s in p.split("."):
            if s and not s.startswith("_"):
                segmentos.append(s.replace("\u0000", "."))
    return ".".join(segmentos), eh_layout


@dataclass
class RotaResolvida:
    entrada: str
    normalizada: str
    slug: str
    primarios: List[str]
    layouts: List[str]


def _sem_index(chave: str) -> str:
    if chave == "index":
        return ""
    return chave[: -len(".index")] if chave.endswith(".index") else chave


def resolver_rota(rota: str, raiz: Path = RAIZ) -> RotaResolvida:
    """Primários: arquivos cuja chave (sem '.index') == alvo. Layouts: route.tsx em diretório ancestral."""
    norm = normalizar_rota(rota)
    alvo = _sem_index(norm)
    base = raiz / DIR_ROTAS
    primarios: List[str] = []
    candidatos_layout: List[Path] = []
    for arq in sorted(base.rglob("*")):
        if not arq.is_file() or arq.suffix not in (".ts", ".tsx") or arq.name == "__root.tsx":
            continue
        chave, eh_layout = chave_arquivo_rota(arq.relative_to(base).as_posix())
        if eh_layout:
            candidatos_layout.append(arq)
        elif _sem_index(chave) == alvo:
            primarios.append(rel(arq, raiz))
    layouts = [
        rel(lay, raiz)
        for lay in candidatos_layout
        if any((raiz / p).resolve().is_relative_to(lay.parent.resolve()) for p in primarios)
    ]
    return RotaResolvida(rota, norm, slug_rota(rota), primarios, layouts)


def listar_rotas(raiz: Path = RAIZ) -> List[Tuple[str, str]]:
    base = raiz / DIR_ROTAS
    saida: List[Tuple[str, str]] = []
    for arq in sorted(base.rglob("*")):
        if arq.is_file() and arq.suffix in (".ts", ".tsx") and arq.name != "__root.tsx":
            chave, eh_layout = chave_arquivo_rota(arq.relative_to(base).as_posix())
            if not eh_layout:
                saida.append((slug_rota(chave or "/"), rel(arq, raiz)))
    return saida


# ---------------------------------------------------------------------------
# Coleta de contexto
# ---------------------------------------------------------------------------

def _resolver_import(origem: Path, especificador: str, raiz: Path) -> Optional[Path]:
    if especificador.startswith("@/"):
        base = raiz / "src" / especificador[2:]
    elif especificador.startswith("."):
        base = (origem.parent / especificador)
    else:
        return None
    for ext in EXTENSOES:
        cand = Path(str(base) + ext)
        if cand.is_file():
            return cand.resolve()
    return None


def _nao_varrer(caminho_rel: str) -> bool:
    return any(caminho_rel == p or caminho_rel.startswith(p) for p in NAO_VARRER)


def varrer_sinais(texto: str) -> Dict[str, List[int]]:
    achados: Dict[str, List[int]] = {k: [] for k in SINAIS}
    for n, linha in enumerate(texto.splitlines(), start=1):
        for chave, rx in _SINAIS_RE.items():
            if rx.search(linha):
                achados[chave].append(n)
    return {k: v for k, v in achados.items() if v}


def coletar_contexto(res: RotaResolvida, profundidade: int = 2, raiz: Path = RAIZ) -> Dict[str, object]:
    arquivos: Dict[str, Dict[str, object]] = {}
    fila: List[Tuple[Path, int, str]] = [((raiz / p).resolve(), 0, "primario") for p in res.primarios]
    fila += [((raiz / p).resolve(), 0, "layout") for p in res.layouts]
    while fila:
        caminho, nivel, papel = fila.pop(0)
        chave = rel(caminho, raiz)
        if chave in arquivos:
            continue
        texto = ler(caminho)
        linhas = texto.count("\n") + (0 if texto.endswith("\n") or not texto else 1)
        info: Dict[str, object] = {"papel": papel, "nivel": nivel, "loc": linhas, "sha256": sha256(caminho)}
        if _nao_varrer(chave):
            info["varrido"] = False
            arquivos[chave] = info
            continue
        info["varrido"] = True
        info["grande"] = linhas > LIMITE_LOC_GRANDE
        info["sinais"] = varrer_sinais(texto)
        imports_locais: List[str] = []
        for esp in sorted(set(_RE_IMPORT.findall(texto))):
            alvo = _resolver_import(caminho, esp, raiz)
            if alvo is None:
                continue
            alvo_rel = rel(alvo, raiz)
            imports_locais.append(alvo_rel)
            if papel != "layout" and nivel < profundidade:
                fila.append((alvo, nivel + 1, "dependencia"))
        info["imports_locais"] = imports_locais
        if papel == "primario":
            m = _RE_CREATE_ROUTE.search(texto)
            info["caminho_rota"] = m.group(1) if m else None
            info["opcoes_rota"] = {op: bool(re.search(r"\b" + op + r"\s*:", texto)) for op in OPCOES_ROTA}
        arquivos[chave] = info

    testes: List[str] = []
    dir_testes = raiz / "tests"
    if dir_testes.is_dir():
        alvos = {Path(a).with_suffix("").as_posix() for a, i in arquivos.items() if i.get("papel") != "layout"}
        nomes = {Path(a).stem for a in alvos}
        for t in sorted(dir_testes.rglob("*.test.*")):
            conteudo = ler(t)
            for esp in _RE_IMPORT.findall(conteudo):
                alvo = _resolver_import(t, esp, raiz)
                if alvo is not None and Path(rel(alvo, raiz)).with_suffix("").as_posix() in alvos:
                    testes.append(rel(t, raiz))
                    break
            else:
                if any(n in t.stem for n in nomes if len(n) > 3 and n != "index"):
                    testes.append(rel(t, raiz))

    totais: Dict[str, int] = {}
    for info in arquivos.values():
        for k, v in (info.get("sinais") or {}).items():  # type: ignore[union-attr]
            totais[k] = totais.get(k, 0) + len(v)

    return {
        "versao": 1,
        "rota": res.entrada,
        "rota_normalizada": res.normalizada,
        "slug": res.slug,
        "commit": commit_atual(raiz),
        "profundidade": profundidade,
        "primarios": res.primarios,
        "layouts": res.layouts,
        "arquivos": dict(sorted(arquivos.items())),
        "testes_relacionados": sorted(set(testes)),
        "totais_sinais": dict(sorted(totais.items())),
    }


def renderizar_contexto_md(ctx: Dict[str, object]) -> str:
    arquivos: Dict[str, Dict[str, object]] = ctx["arquivos"]  # type: ignore[assignment]
    out = [
        f"# Contexto determinístico — `{ctx['rota']}`",
        "",
        f"> Gerado por `scripts/melhoria/app_melhoria.py` · Commit `{ctx['commit']}` · Slug `{ctx['slug']}`",
        "> Sinais são **pistas**, não achados. Todo achado precisa ser confirmado lendo o código.",
        "",
        "## Arquivos",
        "",
        "| Arquivo | Papel | Nível | LOC | Varrido |",
        "|---|---|---|---|---|",
    ]
    for caminho, info in arquivos.items():
        grande = " ⚠" if info.get("grande") else ""
        out.append(f"| `{caminho}` | {info['papel']} | {info['nivel']} | {info['loc']}{grande} | {'sim' if info.get('varrido') else 'não'} |")
    out += ["", "## Opções da rota (arquivos primários)", ""]
    for caminho, info in arquivos.items():
        if info.get("papel") == "primario":
            ops = info.get("opcoes_rota") or {}
            presentes = ", ".join(k for k, v in ops.items() if v) or "nenhuma"  # type: ignore[union-attr]
            ausentes = ", ".join(k for k, v in ops.items() if not v) or "nenhuma"  # type: ignore[union-attr]
            out.append(f"- `{caminho}` → rota `{info.get('caminho_rota')}` · presentes: {presentes} · ausentes: {ausentes}")
    out += ["", "## Testes relacionados", ""]
    testes: List[str] = ctx["testes_relacionados"]  # type: ignore[assignment]
    out += [f"- `{t}`" for t in testes] or ["- **nenhum** (gap de cobertura provável)"]
    out += ["", "## Sinais estáticos (arquivo:linhas)", ""]
    for caminho, info in arquivos.items():
        sinais: Dict[str, List[int]] = info.get("sinais") or {}  # type: ignore[assignment]
        if not sinais:
            continue
        out.append(f"### `{caminho}`")
        out.append("")
        for k, linhas in sinais.items():
            amostra = ", ".join(str(n) for n in linhas[:25]) + (" …" if len(linhas) > 25 else "")
            out.append(f"- **{k}** ({len(linhas)}): {amostra}")
        out.append("")
    return "\n".join(out).rstrip() + "\n"


# ---------------------------------------------------------------------------
# Parser dos relatórios
# ---------------------------------------------------------------------------

_RE_COMENTARIO = re.compile(r"<!--.*?-->", re.S)
_RE_BLOCO_CODIGO = re.compile(r"```.*?```", re.S)
_RE_ITEM = re.compile(r"^###\s+([AM])-(\d{3})\s+·\s+(.+?)\s*$", re.M)
_RE_CAMPO = re.compile(r"^- \*\*([^*]+?):\*\*[ \t]*(.*)$")
_RE_REF = re.compile(r"`([^`\s]+?)(?::(\d+)(?:-(\d+))?)?`")
_RE_FASE = re.compile(r"^\s*- \*\*Fase\s+(\d+)\s+—\s+[^*]+:\*\*", re.M)


@dataclass
class Item:
    prefixo: str
    numero: int
    titulo: str
    campos: Dict[str, str] = field(default_factory=dict)

    @property
    def ident(self) -> str:
        return f"{self.prefixo}-{self.numero:03d}"


def _limpar(texto: str) -> str:
    return _RE_COMENTARIO.sub("", texto)


def parse_itens(texto: str) -> List[Item]:
    limpo = _limpar(texto)
    marcas = list(_RE_ITEM.finditer(limpo))
    itens: List[Item] = []
    for i, m in enumerate(marcas):
        fim = marcas[i + 1].start() if i + 1 < len(marcas) else len(limpo)
        corpo = limpo[m.end():fim]
        corpo = re.split(r"^#{1,3}\s", corpo, maxsplit=1, flags=re.M)[0]
        item = Item(m.group(1), int(m.group(2)), m.group(3))
        atual: Optional[str] = None
        for linha in corpo.splitlines():
            cm = _RE_CAMPO.match(linha)
            if cm:
                atual = cm.group(1).strip()
                item.campos[atual] = cm.group(2).strip()
            elif atual is not None:
                item.campos[atual] += "\n" + linha
        item.campos = {k: v.strip() for k, v in item.campos.items()}
        itens.append(item)
    return itens


def _validar_refs(valor: str, raiz: Path, ident: str, campo: str) -> Tuple[List[str], List[Tuple[str, int]]]:
    erros: List[str] = []
    refs_linha: List[Tuple[str, int]] = []
    refs = _RE_REF.findall(valor)
    if not refs:
        return [f"{ident}: campo '{campo}' sem referência `caminho[:linha]`"], []
    for caminho, l1, l2 in refs:
        alvo = raiz / caminho
        if not alvo.exists():
            erros.append(f"{ident}: '{campo}' referencia caminho inexistente `{caminho}`")
            continue
        if alvo.is_dir():
            if l1:
                erros.append(f"{ident}: '{campo}' aponta linha em diretório `{caminho}`")
            continue
        if l1:
            total = ler(alvo).count("\n") + 1
            a, b = int(l1), int(l2 or l1)
            if a < 1 or b < a or b > total:
                erros.append(f"{ident}: '{campo}' linha fora do arquivo `{caminho}:{l1}{'-' + l2 if l2 else ''}` (arquivo tem {total})")
            else:
                refs_linha.append((caminho, a))
    return erros, refs_linha


def _normalizar_ws(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip()


def _obter_linhas_no_commit(caminho_rel: str, commit: str, raiz: Path) -> Optional[List[str]]:
    try:
        res = subprocess.run(
            ["git", "show", f"{commit}:{caminho_rel}"],
            cwd=raiz,
            capture_output=True,
            text=True,
            check=True,
        )
        return res.stdout.splitlines()
    except Exception:
        return None


def _validar_evidencia(
    item: Item, refs_linha: List[Tuple[str, int]], raiz: Path, commit: Optional[str] = None
) -> List[str]:
    evid = item.campos.get("Evidência", "")
    trechos = [t for t in re.findall(r"`([^`]+)`", evid) if t.strip()]
    if not trechos:
        return [f"{item.ident}: 'Evidência' exige ao menos um trecho de código literal entre crases"]
    if not refs_linha:
        return [f"{item.ident}: 'Evidência' exige 'Onde' com `arquivo:linha`"]
    erros: List[str] = []
    for trecho in trechos:
        alvo = _normalizar_ws(trecho)
        encontrado = False
        for caminho, linha in refs_linha:
            linhas = ler(raiz / caminho).splitlines()
            janela = " ".join(linhas[max(0, linha - 4): linha + 3])
            if alvo in _normalizar_ws(janela):
                encontrado = True
                break
            # Fallback histórico: se o código foi corrigido na working tree, valida no commit auditado
            if commit and commit != "sem-commit":
                linhas_commit = _obter_linhas_no_commit(caminho, commit, raiz)
                if linhas_commit is not None:
                    janela_commit = " ".join(linhas_commit[max(0, linha - 4): linha + 3])
                    if alvo in _normalizar_ws(janela_commit):
                        encontrado = True
                        break
        if not encontrado:
            erros.append(f"{item.ident}: trecho de evidência `{trecho[:60]}` não existe a ±3 linhas de nenhum 'Onde'")
    return erros


def _exigir_texto(item: Item, campo: str, minimo: int = 20) -> List[str]:
    v = item.campos.get(campo)
    if v is None:
        return [f"{item.ident}: campo obrigatório ausente '{campo}'"]
    if len(_normalizar_ws(v)) < minimo:
        return [f"{item.ident}: campo '{campo}' raso (< {minimo} caracteres)"]
    return []


def _exigir_enum(item: Item, campo: str, opcoes: Sequence[str]) -> List[str]:
    v = item.campos.get(campo)
    if v is None:
        return [f"{item.ident}: campo obrigatório ausente '{campo}'"]
    if v not in opcoes:
        return [f"{item.ident}: '{campo}' = '{v}' fora do domínio {list(opcoes)}"]
    return []


def _validar_sequencia(itens: List[Item], prefixo: str) -> List[str]:
    erros: List[str] = []
    if not itens:
        return [f"nenhum item {prefixo}-NNN encontrado"]
    for esperado, item in enumerate(itens, start=1):
        if item.prefixo != prefixo:
            erros.append(f"{item.ident}: prefixo inválido neste relatório (esperado {prefixo}-)")
        if item.numero != esperado:
            erros.append(f"{item.ident}: numeração fora de sequência (esperado {prefixo}-{esperado:03d})")
    return erros


def validar_achados(
    texto: str, raiz: Path = RAIZ, commit: Optional[str] = None
) -> Tuple[List[str], List[Item]]:
    itens = parse_itens(texto)
    erros = _validar_sequencia(itens, "A")
    for it in itens:
        erros += _exigir_enum(it, "Tipo", TIPOS_ACHADO)
        erros += _exigir_enum(it, "Severidade", SEVERIDADES)
        if "Onde" not in it.campos:
            erros.append(f"{it.ident}: campo obrigatório ausente 'Onde'")
            refs_linha: List[Tuple[str, int]] = []
        else:
            e, refs_linha = _validar_refs(it.campos["Onde"], raiz, it.ident, "Onde")
            erros += e
        erros += _exigir_texto(it, "O que é", 30)
        if it.campos.get("Tipo") in TIPOS_EXIGEM_EVIDENCIA or "Evidência" in it.campos:
            erros += _validar_evidencia(it, refs_linha, raiz, commit=commit)
        plano = it.campos.get("Plano de ação")
        if plano is None:
            erros.append(f"{it.ident}: campo obrigatório ausente 'Plano de ação'")
        elif not re.search(r"^\s*\d+\.\s+\S", plano, re.M):
            erros.append(f"{it.ident}: 'Plano de ação' exige passos numerados (1. 2. ...)")
        elif not re.search(r"^\s*\d+\.\s+.*\b[Vv]erifica", plano, re.M):
            erros.append(f"{it.ident}: 'Plano de ação' exige um passo de verificação ('Verificar: ...')")
    return erros, itens


def validar_melhorias(texto: str, ids_achados: Sequence[str], raiz: Path = RAIZ) -> Tuple[List[str], List[Item]]:
    itens = parse_itens(texto)
    erros = _validar_sequencia(itens, "M")
    for it in itens:
        erros += _exigir_enum(it, "Tipo", TIPOS_MELHORIA)
        erros += _exigir_enum(it, "Prioridade", PRIORIDADES)
        erros += _exigir_enum(it, "Esforço", ESFORCOS)
        if "Ancoragem" not in it.campos:
            erros.append(f"{it.ident}: campo obrigatório ausente 'Ancoragem'")
        else:
            erros += _validar_refs(it.campos["Ancoragem"], raiz, it.ident, "Ancoragem")[0]
        erros += _exigir_texto(it, "Por que", 30)
        erros += _exigir_texto(it, "Valor agregado", 30)
        rel_ids = re.findall(r"\bA-\d{3}\b", it.campos.get("Relacionado", ""))
        for rid in rel_ids:
            if rid not in ids_achados:
                erros.append(f"{it.ident}: 'Relacionado' cita {rid} inexistente no RELATORIO-01")
        plano = it.campos.get("Plano de ação")
        if plano is None:
            erros.append(f"{it.ident}: campo obrigatório ausente 'Plano de ação'")
            continue
        fases = list(_RE_FASE.finditer(plano))
        if len(fases) < 2:
            erros.append(f"{it.ident}: 'Plano de ação' exige ≥ 2 fases no formato '- **Fase N — Nome:**'")
            continue
        for i, f in enumerate(fases):
            if int(f.group(1)) != i + 1:
                erros.append(f"{it.ident}: fases fora de sequência (Fase {f.group(1)} na posição {i + 1})")
            fim = fases[i + 1].start() if i + 1 < len(fases) else len(plano)
            corpo = plano[f.end():fim]
            if not re.search(r"^\s+- (?!Aceite:)\S", corpo, re.M):
                erros.append(f"{it.ident}: Fase {f.group(1)} sem tarefas ('  - ...')")
            if not re.search(r"^\s+- Aceite:\s*\S.{9,}", corpo, re.M):
                erros.append(f"{it.ident}: Fase {f.group(1)} sem critério binário ('  - Aceite: ...')")
    return erros, itens


# ---------------------------------------------------------------------------
# Resumo (bloco gerado, idempotente)
# ---------------------------------------------------------------------------

def _contar(itens: List[Item], campo: str, dominio: Sequence[str]) -> List[Tuple[str, int]]:
    return [(d, sum(1 for i in itens if i.campos.get(campo) == d)) for d in dominio]


def renderizar_resumo(itens: List[Item], tipo_relatorio: str) -> str:
    if tipo_relatorio == "achados":
        eixos = [("Tipo", TIPOS_ACHADO), ("Severidade", SEVERIDADES)]
    else:
        eixos = [("Tipo", TIPOS_MELHORIA), ("Prioridade", PRIORIDADES), ("Esforço", ESFORCOS)]
    linhas = [RESUMO_INICIO, "", f"**Total:** {len(itens)}", ""]
    for campo, dominio in eixos:
        linhas.append(f"| {campo} | " + " | ".join(dominio) + " |")
        linhas.append("|---|" + "---|" * len(dominio))
        linhas.append("| Qtd | " + " | ".join(str(n) for _, n in _contar(itens, campo, dominio)) + " |")
        linhas.append("")
    linhas.append("| ID | Título | " + " | ".join(c for c, _ in eixos) + " |")
    linhas.append("|---|---|" + "---|" * len(eixos))
    for it in itens:
        linhas.append(f"| {it.ident} | {it.titulo} | " + " | ".join(it.campos.get(c, "?") for c, _ in eixos) + " |")
    linhas += ["", RESUMO_FIM]
    return "\n".join(linhas)


def extrair_resumo(texto: str) -> Optional[str]:
    i, f = texto.find(RESUMO_INICIO), texto.find(RESUMO_FIM)
    if i < 0 or f < 0 or f < i:
        return None
    return texto[i: f + len(RESUMO_FIM)]


def aplicar_resumo(texto: str, bloco: str) -> str:
    atual = extrair_resumo(texto)
    if atual is None:
        raise ValueError("marcadores RESUMO:INICIO/FIM ausentes")
    return texto.replace(atual, bloco, 1)


# ---------------------------------------------------------------------------
# Validação completa de uma pasta de rota
# ---------------------------------------------------------------------------

def validar_pasta(pasta: Path, raiz: Path = RAIZ) -> List[str]:
    if (pasta / "PIPELINE.json").is_file():  # layout em fases (Fase 0..03): regras em ciclo.py
        import ciclo
        return ciclo.validar_pipeline(pasta, raiz)
    erros: List[str] = []
    arq_ctx = pasta / ARQ_CONTEXTO
    if not arq_ctx.is_file():
        return [f"{ARQ_CONTEXTO} ausente (rode: app_melhoria.py init <rota>)"]
    try:
        ctx = json.loads(ler(arq_ctx))
    except json.JSONDecodeError as exc:
        return [f"{ARQ_CONTEXTO} inválido: {exc}"]
    if ctx.get("slug") != pasta.name:
        erros.append(f"slug do contexto '{ctx.get('slug')}' difere da pasta '{pasta.name}'")
    commit = str(ctx.get("commit", ""))

    ids_achados: List[str] = []
    for nome, tipo in ((ARQ_ACHADOS, "achados"), (ARQ_MELHORIAS, "melhorias")):
        arq = pasta / nome
        if not arq.is_file():
            erros.append(f"{nome} ausente")
            continue
        texto = ler(arq)
        limpo = _limpar(_RE_BLOCO_CODIGO.sub("", texto))
        for ph in PLACEHOLDERS:
            if ph in limpo:
                erros.append(f"{nome}: placeholder '{ph}' não preenchido")
        if f"Commit: `{commit}`" not in texto:
            erros.append(f"{nome}: cabeçalho sem 'Commit: `{commit}`' do CONTEXTO.json")
        if tipo == "achados":
            e, itens = validar_achados(texto, raiz, commit=commit)
            ids_achados = [i.ident for i in itens]
        else:
            e, itens = validar_melhorias(texto, ids_achados, raiz)
        erros += [f"{nome}: {x}" for x in e]
        bloco = extrair_resumo(texto)
        if bloco is None:
            erros.append(f"{nome}: marcadores de RESUMO ausentes")
        elif bloco != renderizar_resumo(itens, tipo):
            erros.append(f"{nome}: RESUMO desatualizado (rode: app_melhoria.py resumo {pasta.name})")
    return erros
