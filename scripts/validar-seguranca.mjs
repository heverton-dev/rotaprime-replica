#!/usr/bin/env node
// Gate determinístico de segurança (blindagem AIDD). Sem LLM: só regras objetivas.
// Uso: node scripts/validar-seguranca.mjs  → exit 1 se alguma regra falhar.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

// Migrations antigas que já criam contas com senha (aplicadas no Supabase; o histórico não pode ser reescrito).
// Nenhuma migration nova pode entrar nesta lista: contas se criam pela administração da app.
const MIGRATIONS_LEGADAS_COM_CONTAS = [
  "supabase/migrations/20260925174826_daee476e-f545-478c-b2a0-8e131b1451ec.sql",
  "drizzle/migrations/0002_rotaprime_seed_users.sql",
  "drizzle/migrations/0005_rotaprime_env_users.sql",
];

const rastreados = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n").filter(Boolean);
const ler = (p) => readFileSync(p, "utf8");
const falhas = [];
const regra = (id, ok, detalhe) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${id} ${detalhe}`);
  if (!ok) falhas.push(id);
};

// R1 — nenhum .env real no git
const envs = rastreados.filter((p) => /(^|\/)\.env(\..+)?$/.test(p) && !p.endsWith(".env.example"));
regra("R1", envs.length === 0, envs.length ? `arquivos .env versionados: ${envs.join(", ")}` : ".env fora do git");

// R2 — .env.example existe
regra("R2", existsSync(".env.example"), ".env.example presente");

// R3 — service role só em código de servidor e nunca com prefixo VITE_
const codigo = rastreados.filter((p) => /^src\/.*\.(ts|tsx)$/.test(p) && existsSync(p));
const vazamentos = codigo.filter((p) => {
  const t = ler(p);
  if (/VITE_[A-Z_]*SERVICE_ROLE/.test(t)) return true;
  return /SERVICE_ROLE/.test(t) && !/\.server\.ts$/.test(p);
});
regra("R3", vazamentos.length === 0, vazamentos.length ? `service role fora de *.server.ts: ${vazamentos.join(", ")}` : "service role só no servidor");

// R4 — migrations não criam contas/senhas
const migrations = rastreados.filter((p) => /^(supabase|drizzle)\/migrations\/.*\.sql$/.test(p) && existsSync(p));
const comSenha = migrations.filter(
  (p) => !MIGRATIONS_LEGADAS_COM_CONTAS.includes(p) && /encrypted_password|\bcrypt\s*\(/i.test(ler(p)),
);
regra("R4", comSenha.length === 0, comSenha.length ? `migration com senha: ${comSenha.join(", ")}` : "nenhuma migration nova com senha");

// R5 — toda tabela criada tem RLS ligado
const sql = migrations.map(ler).join("\n");
const tabelas = [...sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?"?(\w+)"?/gi)].map((m) => m[1]);
const semRls = tabelas.filter(
  (t) => !new RegExp(String.raw`alter\s+table\s+(?:public\.)?"?${t}"?\s+enable\s+row\s+level\s+security`, "i").test(sql),
);
regra("R5", semRls.length === 0, semRls.length ? `tabelas sem RLS: ${semRls.join(", ")}` : `RLS em ${tabelas.length} tabela(s)`);

// R6 — endpoints públicos não consultam o banco (MCP é só leitura de metadados, sem dados pessoais)
const publicos = codigo.filter((p) => p.startsWith("src/routes/api/public/"));
const comBanco = publicos.filter((p) => /supabase|\.from\s*\(\s*["'`]/.test(ler(p)));
regra("R6", comBanco.length === 0, comBanco.length ? `endpoint público acessa banco: ${comBanco.join(", ")}` : "endpoints públicos sem acesso ao banco");

if (falhas.length) {
  console.error(`\nGate de segurança reprovado: ${falhas.join(", ")}`);
  process.exit(1);
}
console.log("\nGate de segurança: OK");
