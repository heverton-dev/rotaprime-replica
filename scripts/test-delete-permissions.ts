import { createClient } from "@supabase/supabase-js";

const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || "";
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || "";
const supabase = createClient(url, key);

async function test() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: process.env.EMAIL_USER_GOD || "",
    password: process.env.PASSWORD_USER_GOD || "",
  });

  if (error) {
    console.error("Erro login:", error.message);
    return;
  }
  console.log("Logado como:", data.user.email);

  // Testar delete em courier_alerts ou courier_locations
  const { data: alerts, error: errA } = await supabase.from("courier_alerts").select("id").limit(1);
  console.log("Alerts test select:", alerts, errA?.message);

  // Testar se consegue deletar de courier_alerts
  if (alerts && alerts.length > 0) {
    const { error: errDel } = await supabase.from("courier_alerts").delete().eq("id", alerts[0].id);
    console.log("Teste delete courier_alerts:", errDel ? "ERRO: " + errDel.message : "SUCESSO DELETOU");
  }

  // Testar se consegue deletar stops e delivery_routes
  const { data: rts } = await supabase.from("delivery_routes").select("id").limit(1);
  if (rts && rts.length > 0) {
    console.log("Rota para teste:", rts[0].id);
  }
}

test();
