import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { email, password, nome } = await req.json();

    if (!email || !password || !nome) {
      throw new Error("Email, senha e nome são obrigatórios.");
    }

    // Cria o utilizador com email confirmado automaticamente
    const { data: userAuth, error: authError } = await supabaseClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        nome: nome,
      },
    });

    if (authError) throw authError;

    const userId = userAuth.user.id;

    // Atualiza o perfil para forçar a mudança de senha
    const { error: profileError } = await supabaseClient
      .from("profiles")
      .update({ nome, requer_mudanca_senha: true })
      .eq("id", userId);

    if (profileError) throw profileError;

    // Associa o role de estafeta
    const { error: roleError } = await supabaseClient
      .from("user_roles")
      .insert({ user_id: userId, role: "estafeta" });

    if (roleError) throw roleError;

    return new Response(JSON.stringify({ success: true, userId }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
