import { createClient } from "@supabase/supabase-js";
import { limparBaseDeDadosCompleta, injetarAmbienteDemonstrativoCompleto, obterStatusBaseDeDados } from "../src/lib/godDatabaseService.ts";

const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || "";
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || "";
const supabase = createClient(url, key);

async function main() {
  console.log("=== INICIANDO OPERAÇÃO GOD: RESET COMPLETO & INJEÇÃO DE MOCKS ===");

  // 1. Autenticação com credenciais GOD
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: process.env.EMAIL_USER_GOD || "",
    password: process.env.PASSWORD_USER_GOD || "",
  });

  if (authError || !authData.user) {
    console.error("Falha fatal na autenticação GOD:", authError?.message);
    process.exit(1);
  }

  console.log(`Autenticado com sucesso como GOD: ${authData.user.email} (ID: ${authData.user.id})`);

  // 2. Verificar estado anterior
  console.log("\n[1/3] Estado prévio da base de dados:");
  const statusAntes = await obterStatusBaseDeDados(supabase);
  console.table(statusAntes);

  // 3. Executar limpeza completa
  console.log("\n[2/3] Executando LIMPEZA COMPLETA de todos os registros...");
  const resultadoLimpeza = await limparBaseDeDadosCompleta(supabase);
  if (!resultadoLimpeza.sucesso) {
    console.error("Erro na limpeza:", resultadoLimpeza.erro);
    process.exit(1);
  }
  console.log(resultadoLimpeza.mensagem);
  console.log("Registros eliminados:", resultadoLimpeza.detalhes);

  // 4. Injetar novos dados MOC completos para toda a aplicação
  console.log("\n[3/3] Injetando NOVOS DADOS MOC demonstrativos para toda a aplicação...");
  const resultadoMocks = await injetarAmbienteDemonstrativoCompleto(supabase);
  if (!resultadoMocks.sucesso) {
    console.error("Erro na injeção de dados MOC:", resultadoMocks.erro);
    process.exit(1);
  }
  console.log(resultadoMocks.mensagem);
  console.log("Registros criados:", resultadoMocks.detalhes);

  // 5. Estado final consolidado
  console.log("\n=== ESTADO FINAL DA BASE DE DADOS (DEMONSTRATIVO ATIVO) ===");
  const statusDepois = await obterStatusBaseDeDados(supabase);
  console.table(statusDepois);
}

main().catch((err) => {
  console.error("Erro não tratado:", err);
  process.exit(1);
});
