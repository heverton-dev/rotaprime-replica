import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isGodRole, podeAcessarGestao, type AppRole } from "../src/lib/auth";

describe("A-001: Segurança de papéis e privilégio GOD", () => {
  it("concede privilégio GOD estritamente via role no banco de dados", () => {
    assert.equal(isGodRole(["god"]), true);
    assert.equal(isGodRole(["admin", "god"]), true);
    assert.equal(isGodRole(["admin"]), false);
    assert.equal(isGodRole(["estafeta"]), false);
    assert.equal(isGodRole([]), false);
  });

  it("permite acesso de gestão apenas para papéis autorizados", () => {
    assert.equal(podeAcessarGestao(["god"]), true);
    assert.equal(podeAcessarGestao(["super_admin"]), true);
    assert.equal(podeAcessarGestao(["admin"]), true);
    assert.equal(podeAcessarGestao(["colaborador"]), true);
    assert.equal(podeAcessarGestao(["estafeta"]), false);
    assert.equal(podeAcessarGestao([]), false);
  });
});
