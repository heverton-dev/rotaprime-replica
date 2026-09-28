import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/mudar-senha")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });

    const { data: perfil } = await supabase
      .from("profiles")
      .select("requer_mudanca_senha")
      .eq("id", data.user.id)
      .maybeSingle();

    // Se não requer mudança, redirecionar para o destino correto
    if (!perfil?.requer_mudanca_senha) {
      throw redirect({ to: "/dashboard" });
    }
  },
  head: () => ({
    meta: [{ title: "Definir nova senha — Prime Router" }],
  }),
  component: MudarSenha,
});

function MudarSenha() {
  const navigate = useNavigate();
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [aguardar, setAguardar] = useState(false);

  const erros: string[] = [];
  if (senha.length > 0 && senha.length < 8) erros.push("Mínimo 8 caracteres.");
  if (senha && confirmar && senha !== confirmar) erros.push("As senhas não coincidem.");

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (erros.length || !senha) return;

    setAguardar(true);
    try {
      // 1. Atualizar senha no Supabase Auth
      const { error: errSenha } = await supabase.auth.updateUser({ password: senha });
      if (errSenha) throw errSenha;

      // 2. Remover flag de senha temporária no perfil (auditável)
      const { data: user } = await supabase.auth.getUser();
      if (user.user) {
        await supabase
          .from("profiles")
          .update({ requer_mudanca_senha: false })
          .eq("id", user.user.id);
      }

      toast.success("Senha definida com sucesso. Bem-vindo!");
      void navigate({ to: "/dashboard" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao definir senha.";
      toast.error(msg);
    } finally {
      setAguardar(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-6">
        {/* Cabeçalho */}
        <div className="text-center space-y-2">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto">
            <ShieldCheck className="size-8" />
          </span>
          <h1 className="text-2xl font-bold">Defina a sua senha</h1>
          <p className="text-sm text-muted-foreground">
            Por lei (GDPR), a senha temporária atribuída pela empresa deve ser substituída antes de continuar.
            Esta ação é obrigatória e auditada.
          </p>
        </div>

        {/* Formulário */}
        <form onSubmit={(e) => void guardar(e)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="nova-senha">Nova Senha</Label>
            <div className="relative">
              <Input
                id="nova-senha"
                type={mostrar ? "text" : "password"}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                autoComplete="new-password"
                placeholder="Mínimo 8 caracteres"
                className="pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setMostrar((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={mostrar ? "Ocultar senha" : "Mostrar senha"}
              >
                {mostrar ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmar-senha">Confirmar Senha</Label>
            <Input
              id="confirmar-senha"
              type={mostrar ? "text" : "password"}
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              autoComplete="new-password"
              placeholder="Repita a senha"
              required
            />
          </div>

          {/* Indicadores de força */}
          {senha.length > 0 && (
            <div className="space-y-1">
              {[
                { ok: senha.length >= 8, texto: "Mínimo 8 caracteres" },
                { ok: /[A-Z]/.test(senha), texto: "Pelo menos 1 maiúscula" },
                { ok: /[0-9]/.test(senha), texto: "Pelo menos 1 número" },
              ].map(({ ok, texto }) => (
                <p key={texto} className={`text-xs ${ok ? "text-green-600" : "text-muted-foreground"}`}>
                  {ok ? "✓" : "○"} {texto}
                </p>
              ))}
            </div>
          )}

          {erros.map((e) => (
            <p key={e} className="text-sm text-destructive">{e}</p>
          ))}

          <Button
            type="submit"
            className="w-full"
            disabled={aguardar || !!erros.length || !senha || !confirmar}
          >
            {aguardar ? "A guardar…" : "Definir senha e entrar"}
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          Ao definir a sua senha, confirma que tomou conhecimento das políticas de privacidade
          e proteção de dados da empresa (GDPR / Lei n.º 58/2019).
        </p>
      </div>
    </div>
  );
}
