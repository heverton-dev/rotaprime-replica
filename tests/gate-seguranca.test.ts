// Regressões do POSTMORTEM.md: cada problema corrigido na blindagem tem um caso aqui.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const GATE = resolve("scripts/validar-seguranca.mjs");
// Dentro do pre-commit o git exporta GIT_DIR/GIT_INDEX_FILE: sem limpar, o repo temporário
// escreveria no índice e no config do repo real (já aconteceu: core.bare=true).
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));
let dir = "";

function repo(arquivos: Record<string, string>) {
  dir = mkdtempSync(join(tmpdir(), "gate-"));
  execFileSync("git", ["init", "-q"], { cwd: dir, env });
  const base = { ".env.example": "X=\n", ...arquivos };
  for (const [p, conteudo] of Object.entries(base)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), conteudo);
  }
  execFileSync("git", ["add", "-A", "-f"], { cwd: dir, env });
  const r = spawnSync(process.execPath, [GATE], { cwd: dir, env, encoding: "utf8" });
  return { status: r.status, saida: r.stdout + r.stderr };
}

afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

describe("gate de segurança", () => {
  it("passa num repo limpo", () => {
    expect(repo({ "src/a.ts": "export const a = 1;\n" }).status).toBe(0);
  });

  it("R1: reprova .env versionado", () => {
    const r = repo({ ".env": "SENHA=x\n" });
    expect(r.status).toBe(1);
    expect(r.saida).toContain("FAIL R1");
  });

  it("R3: reprova service role em código do navegador", () => {
    const r = repo({ "src/lib/x.ts": "const k = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY;\n" });
    expect(r.saida).toContain("FAIL R3");
  });

  it("R3: aceita service role em *.server.ts", () => {
    const r = repo({ "src/integrations/supabase/client.server.ts": "process.env['SUPABASE_SERVICE_ROLE_KEY'];\n" });
    expect(r.status).toBe(0);
  });

  it("R4: reprova migration nova criando conta com senha", () => {
    const r = repo({ "drizzle/migrations/0099_contas.sql": "UPDATE auth.users SET encrypted_password = crypt('x', gen_salt('bf'));\n" });
    expect(r.saida).toContain("FAIL R4");
  });

  it("R5: reprova tabela sem RLS", () => {
    const r = repo({ "supabase/migrations/1_t.sql": "CREATE TABLE public.segredo (id int);\n" });
    expect(r.saida).toContain("FAIL R5");
  });

  it("R6: reprova endpoint público que consulta o banco", () => {
    const r = repo({ "src/routes/api/public/x.ts": "supabase.from('profiles').select('*');\n" });
    expect(r.saida).toContain("FAIL R6");
  });
});
