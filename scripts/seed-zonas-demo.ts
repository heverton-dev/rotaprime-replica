// Cria/atualiza duas zonas de demonstração compostas por freguesias (CAOP).
// Idempotente: identifica as zonas pelo nome. Uso: npx tsx --env-file=.env scripts/seed-zonas-demo.ts
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import {
  centroGeometria,
  comporFreguesias,
  conflitosZona,
  type Freguesia,
} from "../src/lib/geo/zonaGeo.ts";

const catalogo = (
  JSON.parse(readFileSync("src/lib/geo/freguesias-lisboa.json", "utf8")) as {
    freguesias: Freguesia[];
  }
).freguesias;

const DEMOS = [
  {
    nome: "DEMO Lisboa Ocidental",
    descricao: "Zona de demonstração composta por freguesias CAOP.",
    cor: "#2f7d4f",
    freguesias: ["Belém", "Ajuda", "Alcântara"],
    codigos_postais: ["1300", "1349", "1350", "1400", "1449"],
  },
  {
    nome: "DEMO Lisboa Oriental",
    descricao: "Zona de demonstração composta por freguesias CAOP.",
    cor: "#6b4c9a",
    freguesias: ["Marvila", "Beato", "Olivais", "Parque das Nações"],
    codigos_postais: ["1800", "1885", "1900", "1950", "1990", "1998"],
  },
];

const env = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`Variável ${k} em falta no .env`);
  return v;
};

const supabase = createClient(env("VITE_SUPABASE_URL"), env("VITE_SUPABASE_PUBLISHABLE_KEY"));
const { error: erroLogin } = await supabase.auth.signInWithPassword({
  email: env("EMAIL_ADMIN"),
  password: env("PASSWORD_ADMIN"),
});
if (erroLogin) throw new Error(`Login falhou: ${erroLogin.message}`);

for (const d of DEMOS) {
  const ids = d.freguesias.map((nome) => {
    const f = catalogo.find((x) => x.nome === nome);
    if (!f) throw new Error(`Freguesia desconhecida: ${nome}`);
    return f.id;
  });
  const poligonos = comporFreguesias(ids, catalogo);
  const { data: todas, error: erroTodas } = await supabase
    .from("zones")
    .select("id, nome, poligono, codigos_postais");
  if (erroTodas) throw erroTodas;
  const propria = todas.find((z) => z.nome === d.nome);
  const conflitos = conflitosZona(
    { id: propria?.id, freguesias: ids, poligonos, codigos_postais: d.codigos_postais },
    todas,
    catalogo,
  );
  if (conflitos.length) {
    console.error(`${d.nome} não cumpre a regra de exclusividade:\n- ${conflitos.join("\n- ")}`);
    process.exitCode = 1;
    continue;
  }
  const c = centroGeometria(poligonos);
  const linha = {
    nome: d.nome,
    descricao: d.descricao,
    cor: d.cor,
    codigos_postais: d.codigos_postais,
    poligono: { freguesias: ids, poligonos },
    atribuicao: "dinamica",
    ativa: true,
    centro_lat: c?.[0] ?? null,
    centro_lng: c?.[1] ?? null,
  };
  const { data: existente, error: erroLer } = await supabase
    .from("zones")
    .select("id")
    .eq("nome", d.nome)
    .maybeSingle();
  if (erroLer) throw erroLer;
  const { error } = existente
    ? await supabase.from("zones").update(linha).eq("id", existente.id)
    : await supabase.from("zones").insert(linha);
  if (error) throw new Error(`${d.nome}: ${error.message}`);
  console.log(
    `${existente ? "atualizada" : "criada"}: ${d.nome} (${ids.length} freguesias, ${poligonos.length} contorno)`,
  );
}
await supabase.auth.signOut();
