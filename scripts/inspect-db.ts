import { createClient } from "@supabase/supabase-js";
const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || "";
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || "";
const supabase = createClient(url, key);

async function run() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: process.env.EMAIL_USER_GOD || "",
    password: process.env.PASSWORD_USER_GOD || "",
  });

  if (error) {
    console.error("Erro login god:", error.message);
    process.exit(1);
  }

  console.log("Login god sucesso! User id:", data.user.id);
  const tables = [
    "delivery_routes",
    "stops",
    "vehicles",
    "zones",
    "incidents",
    "expenses",
    "time_entries",
    "maintenance_requests",
    "courier_alerts",
    "checklist_templates",
    "courier_payments",
    "courier_locations",
    "vehicle_expenses",
    "vehicle_maintenance",
    "audit_logs",
    "shift_audit_events",
    "company_settings"
  ];

  for (const t of tables) {
    const { count, error: errCount } = await supabase.from(t).select("*", { count: "exact", head: true });
    if (errCount) {
      console.log(`${t}: ERRO (${errCount.message})`);
    } else {
      console.log(`${t}: ${count} registros`);
    }
  }

  const { data: profs, error: errProfs } = await supabase.from("profiles").select("id, nome");
  console.log("PROFILES:", profs, errProfs?.message);

  const { data: dz, error: eDz } = await supabase.from("delivery_zones").select("*");
  console.log("DELIVERY_ZONES:", dz?.length, eDz?.message);

  const { data: z, error: eZ } = await supabase.from("zones").select("id, nome");
  console.log("ZONES:", z, eZ?.message);

  const { data: v, error: eV } = await supabase.from("vehicles").select("id, matricula, marca, modelo");
  console.log("VEHICLES:", v, eV?.message);
}

run();
