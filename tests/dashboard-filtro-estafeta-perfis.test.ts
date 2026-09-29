import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { filtrarPerfisEstafeta, type PerfilPainel, type PapelUsuario } from "../src/lib/painel";

const CAMINHO_DASHBOARD = "src/routes/_authenticated/dashboard.tsx";

const PERFIS: PerfilPainel[] = [
  { id: "u-gestor", nome: "Gilda Gestora" },
  { id: "u-estafeta", nome: "Edu Estafeta" },
  { id: "u-admin", nome: "Álvaro Admin" },
];

const PAPEIS: PapelUsuario[] = [
  { user_id: "u-gestor", role: "colaborador" },
  { user_id: "u-estafeta", role: "estafeta" },
  { user_id: "u-admin", role: "admin" },
];

describe("A-008: seletor Estafeta lista apenas perfis com papel estafeta", () => {
  it("exclui gestores e administradores, mantendo só o estafeta", () => {
    const resultado = filtrarPerfisEstafeta(PERFIS, PAPEIS);

    assert.deepEqual(
      resultado,
      [{ id: "u-estafeta", nome: "Edu Estafeta" }],
      "o seletor não pode misturar papéis de gestão com estafetas (defeito A-008)",
    );
  });

  it("descarta perfis sem papel estafeta registado em user_roles", () => {
    const resultado = filtrarPerfisEstafeta([{ id: "u-sem-papel", nome: "Sem Papel" }], PAPEIS);

    assert.deepEqual(resultado, [], "perfil sem papel estafeta não pode aparecer no seletor");
  });

  it("devolve lista vazia quando não existe nenhum estafeta cadastrado", () => {
    const resultado = filtrarPerfisEstafeta(
      PERFIS,
      PAPEIS.filter((p) => p.role !== "estafeta"),
    );

    assert.deepEqual(resultado, [], "sem estafetas, o seletor só pode oferecer a opção padrão");
  });

  it("dashboard.tsx restringe as opções do filtro de estafeta aos papéis estafeta", () => {
    const fonte = fs.readFileSync(path.resolve(process.cwd(), CAMINHO_DASHBOARD), "utf-8");

    assert.ok(
      fonte.includes("filtrarPerfisEstafeta("),
      "a consulta de perfis do painel deve aplicar filtrarPerfisEstafeta",
    );
    assert.ok(
      !fonte.includes("as Array<{ id: string; nome: string | null }>"),
      "a consulta de perfis não pode devolver a lista bruta de profiles sem filtrar o papel",
    );
  });
});
