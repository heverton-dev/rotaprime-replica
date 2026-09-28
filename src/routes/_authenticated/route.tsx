import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });

    // LEI INVIOLÁVEL GDPR: verificar se o estafeta precisa mudar a senha temporária
    // Ignorar se já está na rota /mudar-senha para evitar loop
    if (!location.pathname.startsWith("/mudar-senha")) {
      const { data: perfil } = await supabase
        .from("profiles")
        .select("requer_mudanca_senha")
        .eq("id", data.user.id)
        .maybeSingle();

      if (perfil?.requer_mudanca_senha === true) {
        throw redirect({ to: "/mudar-senha" });
      }
    }

    return { user: data.user };
  },
  component: () => <Outlet />,
});
