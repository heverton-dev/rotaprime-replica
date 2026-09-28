import { createClient } from "@supabase/supabase-js";

const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || "";
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || "";
const supabase = createClient(url, key);

async function test() {
  await supabase.auth.signInWithPassword({
    email: process.env.EMAIL_USER_GOD || "",
    password: process.env.PASSWORD_USER_GOD || "",
  });

  const { data: profs } = await supabase.from("profiles").select("id, nome");
  const estafetaId = profs?.find((p) => p.nome?.toLowerCase().includes("estafeta"))?.id || profs?.[0]?.id;
  console.log("Estafeta ID:", estafetaId);

  const { data: rt } = await supabase.from("delivery_routes").select("id").limit(1).single();
  const routeId = rt?.id;
  console.log("Route ID:", routeId);

  // Testar incidents
  const { error: errInc } = await supabase.from("incidents").insert({
    route_id: routeId,
    estafeta_id: estafetaId,
    tipo: "cliente_ausente",
    descricao: "Teste de incidente demonstrativo",
    resolvido: false,
  });
  console.log("Incidents result:", errInc ? errInc.message : "OK");

  // Testar time_entries
  const { error: errTime } = await supabase.from("time_entries").insert({
    user_id: estafetaId,
    tipo: "entrada",
    localizacao: "Armazém Central CTT Lisboa",
  });
  console.log("Time_entries result:", errTime ? errTime.message : "OK");

  // Testar courier_alerts
  const { error: errAlerts } = await supabase.from("courier_alerts").insert({
    courier_id: estafetaId,
    type: "rota_atribuida",
    message: "Nova Rota Lisboa Centro",
    read: false,
  });
  console.log("Courier_alerts result:", errAlerts ? errAlerts.message : "OK");

  // Testar courier_payments
  const { error: errPay } = await supabase.from("courier_payments").insert({
    courier_id: estafetaId,
    period_start: "2026-09-01",
    period_end: "2026-09-15",
    total_deliveries: 100,
    rate_per_delivery: 2.0,
    gross_amount: 200,
    net_amount: 200,
    status: "pago",
  });
  console.log("Courier_payments result:", errPay ? errPay.message : "OK");

  // Testar checklist_templates
  const { error: errCheck } = await supabase.from("checklist_templates").insert({
    title: "Checklist Diário",
    description: "Inspeção",
    items: [{ id: "1", texto: "Óleo", obrigatorio: true }],
  });
  console.log("Checklist_templates result:", errCheck ? errCheck.message : "OK");

  // Testar courier_locations
  const { error: errGps } = await supabase.from("courier_locations").insert({
    estafeta_id: estafetaId,
    latitude: 38.7185,
    longitude: -9.1412,
  });
  console.log("Courier_locations result:", errGps ? errGps.message : "OK");
}

test();
