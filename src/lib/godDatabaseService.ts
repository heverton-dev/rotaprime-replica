import type { SupabaseClient } from "@supabase/supabase-js";
import freguesiasData from "@/lib/geo/freguesias-lisboa.json";
import { comporFreguesias, centroGeometria, type Freguesia } from "@/lib/geo/zonaGeo";

export interface ContagemTabela {
  tabela: string;
  total: number;
}

export interface ResultadoOperacaoGod {
  sucesso: boolean;
  mensagem: string;
  detalhes?: Record<string, number | string>;
  erro?: string;
}

/**
 * Executa a limpeza completa de todos os registros operacionais da aplicação.
 * Preserva estritamente contas de utilizadores (auth.users, user_roles, profiles base)
 * e redefine as configurações centrais para o estado zero-state limpo.
 */
export async function limparBaseDeDadosCompleta(supabase: SupabaseClient): Promise<ResultadoOperacaoGod> {
  const eliminados: Record<string, number> = {};

  try {
    // 1. Apagar paradas de entregas (dependem de rotas)
    const { count: cStops } = await supabase.from("stops").select("id", { count: "exact", head: true });
    if (cStops && cStops > 0) {
      const { error } = await supabase.from("stops").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      if (error) throw new Error(`Falha ao limpar 'stops': ${error.message}`);
    }
    eliminados["stops"] = cStops ?? 0;

    // 2. Apagar ocorrências / incidentes
    const { count: cInc } = await supabase.from("incidents").select("id", { count: "exact", head: true });
    if (cInc && cInc > 0) {
      const { error } = await supabase.from("incidents").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      if (error) throw new Error(`Falha ao limpar 'incidents': ${error.message}`);
    }
    eliminados["incidents"] = cInc ?? 0;

    // 3. Apagar telemetria de estafetas (courier_locations)
    const { count: cLoc } = await supabase.from("courier_locations").select("id", { count: "exact", head: true });
    if (cLoc && cLoc > 0) {
      const { error } = await supabase.from("courier_locations").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      if (error) throw new Error(`Falha ao limpar 'courier_locations': ${error.message}`);
    }
    eliminados["courier_locations"] = cLoc ?? 0;

    // 4. Apagar alertas de estafetas (courier_alerts)
    const { count: cAlerts } = await supabase.from("courier_alerts").select("id", { count: "exact", head: true });
    if (cAlerts && cAlerts > 0) {
      const { error } = await supabase.from("courier_alerts").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      if (error) throw new Error(`Falha ao limpar 'courier_alerts': ${error.message}`);
    }
    eliminados["courier_alerts"] = cAlerts ?? 0;

    // 5. Apagar folha de ponto / turnos (time_entries)
    const { count: cTime } = await supabase.from("time_entries").select("id", { count: "exact", head: true });
    if (cTime && cTime > 0) {
      const { error } = await supabase.from("time_entries").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      if (error) throw new Error(`Falha ao limpar 'time_entries': ${error.message}`);
    }
    eliminados["time_entries"] = cTime ?? 0;

    // 6. Apagar pagamentos e comissões (courier_payments)
    const { count: cPay } = await supabase.from("courier_payments").select("id", { count: "exact", head: true });
    if (cPay && cPay > 0) {
      const { error } = await supabase.from("courier_payments").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      if (error) throw new Error(`Falha ao limpar 'courier_payments': ${error.message}`);
    }
    eliminados["courier_payments"] = cPay ?? 0;

    // 7. Apagar rotas de entrega
    const { count: cRoutes } = await supabase.from("delivery_routes").select("id", { count: "exact", head: true });
    if (cRoutes && cRoutes > 0) {
      const { error } = await supabase.from("delivery_routes").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      if (error) throw new Error(`Falha ao limpar 'delivery_routes': ${error.message}`);
    }
    eliminados["delivery_routes"] = cRoutes ?? 0;

    // 8. Tentar apagar tabelas opcionais se existirem no schema (expenses, maintenance_requests, vehicle_expenses, etc)
    try {
      const { count: cExp } = await supabase.from("expenses").select("id", { count: "exact", head: true });
      if (cExp && cExp > 0) {
        await supabase.from("expenses").delete().neq("id", "00000000-0000-0000-0000-000000000000");
        eliminados["expenses"] = cExp;
      }
    } catch {
      // Ignorar se tabela não existir
    }

    try {
      const { count: cMaint } = await supabase.from("maintenance_requests").select("id", { count: "exact", head: true });
      if (cMaint && cMaint > 0) {
        await supabase.from("maintenance_requests").delete().neq("id", "00000000-0000-0000-0000-000000000000");
        eliminados["maintenance_requests"] = cMaint;
      }
    } catch {
      // Ignorar se não existir
    }

    try {
      const { count: cVExp } = await supabase.from("vehicle_expenses").select("id", { count: "exact", head: true });
      if (cVExp && cVExp > 0) {
        await supabase.from("vehicle_expenses").delete().neq("id", "00000000-0000-0000-0000-000000000000");
        eliminados["vehicle_expenses"] = cVExp;
      }
    } catch {
      // Ignorar
    }

    try {
      const { count: cVMaint } = await supabase.from("vehicle_maintenance").select("id", { count: "exact", head: true });
      if (cVMaint && cVMaint > 0) {
        await supabase.from("vehicle_maintenance").delete().neq("id", "00000000-0000-0000-0000-000000000000");
        eliminados["vehicle_maintenance"] = cVMaint;
      }
    } catch {
      // Ignorar
    }

    // 9. Apagar checklists (checklist_templates)
    try {
      const { count: cCheck } = await supabase.from("checklist_templates").select("id", { count: "exact", head: true });
      if (cCheck && cCheck > 0) {
        await supabase.from("checklist_templates").delete().neq("id", "00000000-0000-0000-0000-000000000000");
        eliminados["checklist_templates"] = cCheck;
      }
    } catch {
      // Ignorar
    }

    // 10. Desvincular matrículas / carrinhas dos perfis para poder apagar veículos
    try {
      await supabase.from("profiles").update({
        matricula_atribuida: null,
      }).neq("id", "00000000-0000-0000-0000-000000000000");
    } catch {
      // Ignorar
    }

    // 11. Apagar veículos / frota (vehicles)
    const { count: cVehicles } = await supabase.from("vehicles").select("id", { count: "exact", head: true });
    if (cVehicles && cVehicles > 0) {
      const { error } = await supabase.from("vehicles").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      if (error) throw new Error(`Falha ao limpar 'vehicles': ${error.message}`);
    }
    eliminados["vehicles"] = cVehicles ?? 0;

    // 12. Apagar zonas geográficas (zones)
    const { count: cZones } = await supabase.from("zones").select("id", { count: "exact", head: true });
    if (cZones && cZones > 0) {
      const { error } = await supabase.from("zones").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      if (error) throw new Error(`Falha ao limpar 'zones': ${error.message}`);
    }
    eliminados["zones"] = cZones ?? 0;

    // 13. Redefinir company_settings para nome padrão limpo sem tag de manutenção/demo
    const { data: currentSettings } = await supabase.from("company_settings").select("id, nome_empresa").maybeSingle();
    if (currentSettings?.id) {
      await supabase.from("company_settings").update({
        nome_empresa: "RotaPrime Logistics (Limpo)",
      }).eq("id", currentSettings.id);
    }

    return {
      sucesso: true,
      mensagem: "Limpeza completa de todos os registros operacionais concluída com sucesso.",
      detalhes: eliminados,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      sucesso: false,
      mensagem: "Erro ao executar limpeza completa da base de dados.",
      erro: msg,
      detalhes: eliminados,
    };
  }
}

/**
 * Injeta o ecossistema completo de dados MOC (Demonstrativos) para toda a aplicação.
 * Cobre Zonas CAOP, Veículos, Rotas ativas/concluídas, Paradas georreferenciadas,
 * Ocorrências, Turnos/Folha de Ponto, Alertas, Pagamentos e Checklists.
 */
export async function injetarAmbienteDemonstrativoCompleto(supabase: SupabaseClient): Promise<ResultadoOperacaoGod> {
  const criados: Record<string, number> = {};

  try {
    // 0. Atualizar company_settings com dados corporativos de demonstração
    const { data: settings } = await supabase.from("company_settings").select("id").maybeSingle();
    if (settings?.id) {
      await supabase.from("company_settings").update({
        nome_empresa: "RotaPrime Portugal Express (Demonstração)",
        nif: "509876543",
        morada: "Avenida da Liberdade, 245, 1250-143 Lisboa",
        telefone: "+351 210 999 888",
        email: "operacoes@rotaprime.pt",
        moeda: "EUR",
        casas_decimais: 2,
      }).eq("id", settings.id);
    }

    // Obter perfis para associar estafetas e staff
    const { data: rolesEstafetas } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "estafeta");

    const idsEstafetas = (rolesEstafetas ?? []).map((r) => r.user_id);
    const { data: perfis } = await supabase.from("profiles").select("id, nome");
    
    // Identificar estafetas reais da base
    const estafeta1Id = idsEstafetas[0] ?? perfis?.find((p) => p.nome?.toLowerCase().includes("estafeta"))?.id ?? perfis?.[0]?.id ?? null;
    const estafeta2Id = idsEstafetas[1] ?? perfis?.find((p) => p.id !== estafeta1Id)?.id ?? null;

    // Atualizar perfis de estafeta com dados ricos de staff e conformidade
    if (estafeta1Id) {
      await supabase.from("profiles").update({
        nome: "João Silva (Estafeta Lisboa Centro)",
        base: "Base Central Lisboa - Prior Velho",
        telefone: "+351 912 345 678",
        nif: "234567890",
        iban: "PT50 0033 0000 12345678901 05",
        carta_conducao: "L-1234567",
        valor_entrega: 2.25,
        valor_recolha: 1.50,
        pode_otimizar: true,
        pode_criar_carga: true,
        pode_inserir_em_rota_iniciada: true,
        ativo: true,
      }).eq("id", estafeta1Id);
    }

    if (estafeta2Id) {
      await supabase.from("profiles").update({
        nome: "Manuel Santos (Estafeta Ocidental)",
        base: "Base Sul Lisboa - Alcântara",
        telefone: "+351 925 876 543",
        nif: "245678901",
        iban: "PT50 0035 0000 98765432101 22",
        carta_conducao: "L-7654321",
        valor_entrega: 2.15,
        valor_recolha: 1.50,
        pode_otimizar: true,
        pode_criar_carga: true,
        pode_inserir_em_rota_iniciada: true,
        ativo: true,
      }).eq("id", estafeta2Id);
    }

    // 1. ZONAS DEMO (CAOP Lisboa)
    const catalogo = (freguesiasData as { freguesias: Freguesia[] }).freguesias;
    const zonasConfig = [
      {
        nome: "Lisboa Centro (Baixa & Chiado)",
        descricao: "Zona central histórica de alta densidade e entregas express.",
        cor: "#2563eb",
        freguesias: ["Santa Maria Maior", "Misericórdia", "Santo António"],
        codigos_postais: ["1100", "1200", "1250"],
      },
      {
        nome: "Lisboa Ocidental (Belém & Alcântara)",
        descricao: "Zona ribeirinha com eixos turísticos e comerciais.",
        cor: "#059669",
        freguesias: ["Belém", "Ajuda", "Alcântara"],
        codigos_postais: ["1300", "1349", "1350", "1400"],
      },
      {
        nome: "Lisboa Oriental (Parque das Nações & Olivais)",
        descricao: "Polo financeiro moderno, sedes corporativas e condomínios.",
        cor: "#7c3aed",
        freguesias: ["Parque das Nações", "Marvila", "Olivais"],
        codigos_postais: ["1800", "1900", "1950", "1990"],
      },
    ];

    let zonasInseridas = 0;
    for (const z of zonasConfig) {
      const fIds = z.freguesias
        .map((fnome) => catalogo.find((c) => c.nome.toLowerCase() === fnome.toLowerCase())?.id)
        .filter((x): x is string => !!x);

      const poligonos = comporFreguesias(fIds, catalogo);
      const centro = centroGeometria(poligonos);

      const { error: errZ } = await supabase.from("zones").insert({
        nome: z.nome,
        descricao: z.descricao,
        cor: z.cor,
        codigos_postais: z.codigos_postais,
        poligono: { freguesias: fIds, poligonos },
        atribuicao: "dinamica",
        ativa: true,
        centro_lat: centro?.[0] ?? 38.7223,
        centro_lng: centro?.[1] ?? -9.1393,
      });
      if (!errZ) zonasInseridas++;
    }
    criados["zones"] = zonasInseridas;

    // 2. VEÍCULOS / CARRINHAS
    const veiculosDemo = [
      {
        matricula: "42-XT-19",
        modelo: "Renault Master 2.3 dCi",
        estado: "ativa",
        km: 42150,
        estafeta_id: estafeta1Id,
      },
      {
        matricula: "89-AA-54",
        modelo: "Mercedes Sprinter 314 CDI",
        estado: "ativa",
        km: 68400,
        estafeta_id: estafeta2Id,
      },
      {
        matricula: "12-ZZ-33",
        modelo: "Peugeot Boxer 2.2 BlueHDi",
        estado: "ativa",
        km: 28900,
        estafeta_id: null,
      },
      {
        matricula: "77-BC-88",
        modelo: "Ford Transit 350L",
        estado: "ativa",
        km: 85200,
        estafeta_id: null,
      },
    ];

    const { data: vInseridos, error: errV } = await supabase
      .from("vehicles")
      .insert(veiculosDemo)
      .select("id, matricula");
    if (errV) throw errV;
    criados["vehicles"] = vInseridos?.length ?? 0;

    const veiculoPrincipalId = vInseridos?.[0]?.id ?? null;
    const veiculoSecundarioId = vInseridos?.[1]?.id ?? null;

    // 3. ROTAS DE ENTREGA
    const hojeStr = new Date().toISOString().slice(0, 10);
    const ontemStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

    const rotasDemo = [
      {
        nome: "[DEMO] Rota 01 — Lisboa Centro (Baixa & Chiado)",
        data: hojeStr,
        estado: "andamento",
        valor_por_parada: 2.25,
        vehicle_id: veiculoPrincipalId,
        estafeta_id: estafeta1Id,
      },
      {
        nome: "[DEMO] Rota 02 — Lisboa Ocidental (Belém & Alcântara)",
        data: hojeStr,
        estado: "andamento",
        valor_por_parada: 2.15,
        vehicle_id: veiculoSecundarioId,
        estafeta_id: estafeta2Id,
      },
      {
        nome: "[DEMO] Rota 03 — Lisboa Oriental (Parque das Nações)",
        data: ontemStr,
        estado: "concluida",
        valor_por_parada: 2.10,
        vehicle_id: veiculoPrincipalId,
        estafeta_id: estafeta1Id,
      },
      {
        nome: "[DEMO] Linha Expresso Prioritária — Coletas Noturnas",
        data: hojeStr,
        estado: "pendente",
        valor_por_parada: 2.50,
        vehicle_id: null,
        estafeta_id: null,
      },
    ];

    const { data: rotasInseridas, error: errR } = await supabase
      .from("delivery_routes")
      .insert(rotasDemo)
      .select("id, nome, estado");
    if (errR) throw errR;
    criados["delivery_routes"] = rotasInseridas?.length ?? 0;

    const rCentro = rotasInseridas?.find((r) => r.nome.includes("Centro"))?.id;
    const rOcidental = rotasInseridas?.find((r) => r.nome.includes("Ocidental"))?.id;
    const rOriental = rotasInseridas?.find((r) => r.nome.includes("Oriental"))?.id;

    // 4. PARADAS (STOPS) GEORREFERENCIADAS EM LISBOA
    const paradasMoc: Array<{
      route_id: string;
      ordem: number;
      cliente: string;
      morada: string;
      codigo_postal: string;
      telefone: string;
      lat: number;
      lng: number;
      estado: "concluida" | "pendente" | "insucesso";
      tipo: "entrega" | "recolha";
      objetos: number;
      iniciada_em: string | null;
      concluida_em: string | null;
      motivo_insucesso: string | null;
      foto_url: string | null;
      assinatura_nome: string | null;
    }> = [];

    // Paradas Rota Centro (Em Andamento)
    if (rCentro) {
      const pontosCentro = [
        { c: "Boutique Nespresso Chiado", m: "Rua Garrett, 8", cp: "1200-203", lat: 38.7107, lng: -9.1415, st: "concluida" as const, tipo: "entrega" as const },
        { c: "Livraria Bertrand Baixa", m: "Rua Garrett, 73", cp: "1200-203", lat: 38.7111, lng: -9.1408, st: "concluida" as const, tipo: "entrega" as const },
        { c: "Farmácia Central do Chiado", m: "Largo do Chiado, 12", cp: "1200-108", lat: 38.7104, lng: -9.1422, st: "concluida" as const, tipo: "entrega" as const },
        { c: "Restaurante Solar dos Presuntos", m: "Rua das Portas de Santo Antão, 150", cp: "1150-269", lat: 38.7188, lng: -9.1414, st: "insucesso" as const, tipo: "entrega" as const, motivo: "Destinatário ausente no horário de almoço" },
        { c: "Gabinete Jurídico & Associados", m: "Avenida da Liberdade, 110, 4º Esq", cp: "1250-146", lat: 38.7205, lng: -9.1451, st: "pendente" as const, tipo: "recolha" as const },
        { c: "Hotel Tivoli Avenida", m: "Avenida da Liberdade, 185", cp: "1250-147", lat: 38.7225, lng: -9.1478, st: "pendente" as const, tipo: "entrega" as const },
        { c: "Clínica Dentária Marquês", m: "Praça Marquês de Pombal, 3", cp: "1250-161", lat: 38.7252, lng: -9.1501, st: "pendente" as const, tipo: "entrega" as const },
        { c: "Consulado Geral Honorário", m: "Rua Castilho, 52", cp: "1250-071", lat: 38.7241, lng: -9.1523, st: "pendente" as const, tipo: "recolha" as const },
        { c: "Agência Criativa Pixel", m: "Rua do Ouro, 88", cp: "1100-062", lat: 38.7118, lng: -9.1384, st: "pendente" as const, tipo: "entrega" as const },
        { c: "Ourivesaria Aliança", m: "Rua da Prata, 142", cp: "1100-420", lat: 38.7126, lng: -9.1373, st: "pendente" as const, tipo: "entrega" as const },
      ];

      pontosCentro.forEach((p, idx) => {
        const isConc = p.st === "concluida";
        paradasMoc.push({
          route_id: rCentro,
          ordem: idx + 1,
          cliente: p.c,
          morada: p.m,
          codigo_postal: p.cp,
          telefone: `+351 91${idx} 44${idx} 88`,
          lat: p.lat,
          lng: p.lng,
          estado: p.st,
          tipo: p.tipo,
          objetos: (idx % 3) + 1,
          iniciada_em: isConc ? new Date(Date.now() - 3600000 + idx * 300000).toISOString() : null,
          concluida_em: isConc ? new Date(Date.now() - 3400000 + idx * 300000).toISOString() : null,
          motivo_insucesso: p.st === "insucesso" ? (p as { motivo?: string }).motivo || "Falha na entrega" : null,
          foto_url: isConc ? "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=300" : null,
          assinatura_nome: isConc ? p.c : null,
        });
      });
    }

    // Paradas Rota Ocidental (Em Andamento)
    if (rOcidental) {
      const pontosOcidental = [
        { c: "Pastéis de Belém", m: "Rua de Belém, 84", cp: "1300-085", lat: 38.6975, lng: -9.2032, st: "concluida" as const, tipo: "entrega" as const },
        { c: "Museu Coleção Berardo", m: "Praça do Império", cp: "1449-003", lat: 38.6958, lng: -9.2091, st: "concluida" as const, tipo: "recolha" as const },
        { c: "Hospital Egas Moniz", m: "Rua da Junqueira, 126", cp: "1349-019", lat: 38.6991, lng: -9.1912, st: "pendente" as const, tipo: "entrega" as const },
        { c: "Lx Factory — Escritório Digital", m: "Rua Rodrigues de Faria, 103", cp: "1300-501", lat: 38.7036, lng: -9.1788, st: "pendente" as const, tipo: "entrega" as const },
        { c: "Centro Náutico de Alcântara", m: "Doca de Santo Amaro", cp: "1350-353", lat: 38.7011, lng: -9.1742, st: "pendente" as const, tipo: "entrega" as const },
        { c: "Palácio Nacional da Ajuda (Serviços)", m: "Largo da Ajuda", cp: "1349-021", lat: 38.7078, lng: -9.1983, st: "pendente" as const, tipo: "entrega" as const },
      ];

      pontosOcidental.forEach((p, idx) => {
        const isConc = p.st === "concluida";
        paradasMoc.push({
          route_id: rOcidental,
          ordem: idx + 1,
          cliente: p.c,
          morada: p.m,
          codigo_postal: p.cp,
          telefone: `+351 92${idx} 11${idx} 99`,
          lat: p.lat,
          lng: p.lng,
          estado: p.st,
          tipo: p.tipo,
          objetos: 1,
          iniciada_em: isConc ? new Date(Date.now() - 5000000 + idx * 400000).toISOString() : null,
          concluida_em: isConc ? new Date(Date.now() - 4800000 + idx * 400000).toISOString() : null,
          motivo_insucesso: null,
          foto_url: isConc ? "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=300" : null,
          assinatura_nome: isConc ? p.c : null,
        });
      });
    }

    // Paradas Rota Oriental (Concluída 100%)
    if (rOriental) {
      const pontosOriental = [
        { c: "Hospital CUF Descobertas", m: "Rua Mário Botas", cp: "1998-018", lat: 38.7612, lng: -9.0965 },
        { c: "Centro Comercial Vasco da Gama", m: "Avenida Dom João II, 40", cp: "1990-094", lat: 38.7677, lng: -9.0974 },
        { c: "Sede Vodafone Portugal", m: "Avenida Dom João II, 36", cp: "1998-017", lat: 38.7651, lng: -9.0962 },
        { c: "Pavilhão do Conhecimento", m: "Largo José Mariano Gago, 1", cp: "1990-073", lat: 38.7629, lng: -9.0945 },
        { c: "Altice Arena (Bastidores)", m: "Rossio dos Olivais", cp: "1990-231", lat: 38.7684, lng: -9.0938 },
      ];

      pontosOriental.forEach((p, idx) => {
        paradasMoc.push({
          route_id: rOriental,
          ordem: idx + 1,
          cliente: p.c,
          morada: p.m,
          codigo_postal: p.cp,
          telefone: `+351 96${idx} 33${idx} 00`,
          lat: p.lat,
          lng: p.lng,
          estado: "concluida",
          tipo: "entrega",
          objetos: 2,
          iniciada_em: new Date(Date.now() - 86400000 + idx * 600000).toISOString(),
          concluida_em: new Date(Date.now() - 86400000 + idx * 600000 + 400000).toISOString(),
          motivo_insucesso: null,
          foto_url: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=300",
          assinatura_nome: p.c,
        });
      });
    }

    if (paradasMoc.length > 0) {
      const { error: errStops } = await supabase.from("stops").insert(paradasMoc);
      if (errStops) throw errStops;
      criados["stops"] = paradasMoc.length;
    }

    // Obter usuário logado para respeitar RLS (time_entries, alerts, locations)
    const { data: authData } = await supabase.auth.getUser();
    const currentUserId = authData?.user?.id ?? estafetaId;

    // 5. OCORRÊNCIAS / INCIDENTES
    if (rCentro && currentUserId) {
      const { data: stopInsucesso } = await supabase
        .from("stops")
        .select("id")
        .eq("route_id", rCentro)
        .eq("estado", "insucesso")
        .maybeSingle();

      const incidentsDemo = [
        {
          stop_id: stopInsucesso?.id ?? null,
          categoria: "entrega_falhada",
          gravidade: "baixa",
          descricao: "Destinatário ausente no horário programado. Foi deixado aviso físico e notificação digital enviada.",
          resumo: "Cliente ausente em horário comercial",
          proximos_passos: ["Contactar cliente por telefone", "Reagendar para o dia seguinte"],
          estado: "aberta",
          created_by: currentUserId,
        },
        {
          stop_id: null,
          categoria: "transito",
          gravidade: "media",
          descricao: "Obras no eixo Marquês de Pombal com corte temporário de faixa e lentidão de 20 minutos.",
          resumo: "Trânsito condicionado por obras municipais",
          proximos_passos: ["Desviar rota secundária via Amoreiras"],
          estado: "fechada",
          created_by: currentUserId,
        },
      ];

      const { error: errInc } = await supabase.from("incidents").insert(incidentsDemo);
      if (!errInc) criados["incidents"] = incidentsDemo.length;
    }

    // 6. FOLHA DE PONTO / TIME ENTRIES (Usa currentUserId conforme política RLS insert_self)
    if (currentUserId) {
      const turnosDemo = [
        { user_id: currentUserId, tipo: "entrada", lat: 38.7223, lng: -9.1393, created_at: new Date(Date.now() - 14400000).toISOString() },
        { user_id: currentUserId, tipo: "pausa", lat: 38.7188, lng: -9.1414, created_at: new Date(Date.now() - 7200000).toISOString() },
        { user_id: currentUserId, tipo: "retorno", lat: 38.7107, lng: -9.1415, created_at: new Date(Date.now() - 5400000).toISOString() },
      ];

      const { error: errTime } = await supabase.from("time_entries").insert(turnosDemo);
      if (!errTime) criados["time_entries"] = turnosDemo.length;
    }

    // 7. ALERTAS OPERACIONAIS (COURIER ALERTS)
    if (currentUserId) {
      const alertsDemo = [
        {
          user_id: currentUserId,
          lat: 38.7223,
          lng: -9.1393,
          mensagem: "Nova Rota 01 Lisboa Centro (Baixa & Chiado) pronta para carregamento.",
          estado: "aberto",
          created_at: new Date(Date.now() - 10800000).toISOString(),
        },
        {
          user_id: currentUserId,
          lat: 38.7252,
          lng: -9.1501,
          mensagem: "Aviso de manutenção preventiva para o veículo 42-XT-19.",
          estado: "resolvido",
          created_at: new Date(Date.now() - 86400000).toISOString(),
        },
      ];

      const { error: errAlerts } = await supabase.from("courier_alerts").insert(alertsDemo);
      if (!errAlerts) criados["courier_alerts"] = alertsDemo.length;
    }

    // 8. PAGAMENTOS / COMISSÕES (COURIER PAYMENTS)
    const pagamentoUser1 = estafeta1Id || currentUserId;
    const pagamentoUser2 = estafeta2Id || currentUserId;
    if (pagamentoUser1) {
      const pagamentosDemo = [
        {
          user_id: pagamentoUser1,
          periodicidade: "quinzenal",
          periodo_inicio: "2026-09-01",
          periodo_fim: "2026-09-15",
          paradas_pagas: 340,
          valor_paradas: 731.00,
          valor_reembolsos: 25.00,
          ajustes: 50.00,
          valor_total: 756.00,
          data_pagamento: "2026-09-18",
          metodo: "transferencia",
          referencia: "TRF-202609-001",
          notas: "Liquidação quinzenal regular com bónus de pontualidade.",
          estado: "pago",
        },
        {
          user_id: pagamentoUser2 ?? pagamentoUser1,
          periodicidade: "quinzenal",
          periodo_inicio: "2026-09-16",
          periodo_fim: "2026-09-30",
          paradas_pagas: 285,
          valor_paradas: 627.00,
          valor_reembolsos: 0.00,
          ajustes: 35.00,
          valor_total: 662.00,
          data_pagamento: null,
          metodo: "transferencia",
          referencia: "PRE-202609-002",
          notas: "Pré-fecho quinzenal em processamento.",
          estado: "pendente",
        },
      ];

      const { error: errPay } = await supabase.from("courier_payments").insert(pagamentosDemo);
      if (!errPay) criados["courier_payments"] = pagamentosDemo.length;
    }

    // 9. CHECKLISTS DE INSPEÇÃO (CHECKLIST TEMPLATES)
    const checklistDemo = {
      nome: "Checklist Diário Pré-Saída de Carrinha",
      tipo: "viatura",
      ambito: "global",
      ativo: true,
      campos: [
        { id: "c1", label: "Nível de óleo e líquido de refrigeração conferidos", tipo: "booleano", obrigatorio: true },
        { id: "c2", label: "Pressão e estado dos pneus em conformidade", tipo: "booleano", obrigatorio: true },
        { id: "c3", label: "Luzes de presença, piscas e médios operacionais", tipo: "booleano", obrigatorio: true },
        { id: "c4", label: "Documentação da viatura e guia de transporte a bordo", tipo: "booleano", obrigatorio: true },
        { id: "c5", label: "Telemóvel do estafeta e bateria portátil carregados", tipo: "booleano", obrigatorio: true },
      ],
    };

    const { error: errCheck } = await supabase.from("checklist_templates").insert(checklistDemo);
    if (!errCheck) criados["checklist_templates"] = 1;

    // 10. TELEMETRIA GPS EM TEMPO REAL (COURIER LOCATIONS)
    if (currentUserId) {
      const { error: errGps } = await supabase.from("courier_locations").upsert({
        user_id: currentUserId,
        lat: 38.7185,
        lng: -9.1412,
        precisao: 8.5,
        updated_at: new Date().toISOString(),
      });
      if (!errGps) criados["courier_locations"] = 1;
    }

    // 11. DESPESAS OPERACIONAIS (EXPENSES)
    if (currentUserId) {
      const despesasDemo = [
        {
          descricao: "Abastecimento Diesel Repsol Chiado — Carrinha 42-XT-19",
          valor: 65.40,
          data: hojeStr,
          user_id: currentUserId,
          reembolsavel: true,
          estado: "aprovado",
        },
        {
          descricao: "Portagem Via Verde Eixo Norte-Sul",
          valor: 4.85,
          data: hojeStr,
          user_id: currentUserId,
          reembolsavel: true,
          estado: "aprovado",
        },
      ];

      const { error: errExp } = await supabase.from("expenses").insert(despesasDemo);
      if (!errExp) criados["expenses"] = despesasDemo.length;
    }

    return {
      sucesso: true,
      mensagem: "Ecossistema demonstrativo completo injetado com sucesso para toda a aplicação.",
      detalhes: criados,
    };
  } catch (err: unknown) {
    let msg = "Erro desconhecido";
    if (err instanceof Error) {
      msg = err.message;
    } else if (typeof err === "object" && err !== null) {
      msg = (err as { message?: string }).message || JSON.stringify(err);
    } else {
      msg = String(err);
    }
    return {
      sucesso: false,
      mensagem: "Falha ao injetar ambiente demonstrativo.",
      erro: msg,
      detalhes: criados,
    };
  }
}

/**
 * Obtém contagem em tempo real das principais tabelas do ecossistema.
 */
export async function obterStatusBaseDeDados(supabase: SupabaseClient): Promise<ContagemTabela[]> {
  const tabelas = [
    { tabela: "delivery_routes", nome: "Rotas de Entrega" },
    { tabela: "stops", nome: "Paradas / Entregas" },
    { tabela: "vehicles", nome: "Veículos da Frota" },
    { tabela: "zones", nome: "Zonas Geográficas" },
    { tabela: "incidents", nome: "Ocorrências" },
    { tabela: "time_entries", nome: "Pontos & Turnos" },
    { tabela: "courier_alerts", nome: "Alertas de Estafetas" },
    { tabela: "courier_payments", nome: "Pagamentos de Estafetas" },
    { tabela: "checklist_templates", nome: "Templates de Checklist" },
    { tabela: "courier_locations", nome: "Posicionamento GPS" },
  ];

  const resultados: ContagemTabela[] = [];

  for (const t of tabelas) {
    try {
      const { count } = await supabase.from(t.tabela).select("*", { count: "exact", head: true });
      resultados.push({ tabela: t.nome, total: count ?? 0 });
    } catch {
      resultados.push({ tabela: t.nome, total: 0 });
    }
  }

  return resultados;
}
