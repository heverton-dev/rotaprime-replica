import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Crown, Shield, Briefcase, Truck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/shared";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar" },
      { name: "description", content: "Acesso ao painel de gestão e à aplicação do estafeta." },
      { property: "og:title", content: "Entrar" },
      {
        property: "og:description",
        content: "Acesso ao painel de gestão e à aplicação do estafeta.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { session, isGestor, roles } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pronto, setPronto] = useState(false);
  useEffect(() => setPronto(true), []);

  useEffect(() => {
    if (session && roles.length > 0) {
      void navigate({ to: isGestor ? "/dashboard" : "/app", replace: true });
    }
  }, [session, roles, isGestor, navigate]);

  async function entrarComCredenciais(eMail: string, passWord: string) {
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: eMail, password: passWord });
      if (error) {
        toast.error(`Falha no login: ${error.message}`);
      } else {
        toast.success("Autenticado com sucesso!");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro desconhecido";
      toast.error(`Erro de conexão com o Supabase: ${msg}`);
    } finally {
      setBusy(false);
    }
  }

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    await entrarComCredenciais(email, password);
  }

  return (
    <div className="fixed inset-0 h-[100dvh] w-full overflow-hidden bg-muted/40 flex items-center justify-center p-3 sm:p-4 select-none">
      <div className="w-full max-w-sm sm:max-w-md my-auto flex flex-col justify-center">
        <div className="mb-2.5 sm:mb-4 flex items-center justify-center shrink-0">
          <Logo size="lg" />
        </div>

        <Card className="border-border shadow-md">
          <CardHeader className="space-y-1 text-center sm:text-left p-4 sm:p-6 pb-2 sm:pb-3">
            <CardTitle className="text-lg sm:text-xl font-bold">Acesso à plataforma</CardTitle>
            <CardDescription className="text-xs">
              Área reservada. Os acessos são geridos pela administração.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <form onSubmit={entrar} className="space-y-2.5 sm:space-y-3">
              <div className="space-y-1">
                <Label htmlFor="email" className="text-xs font-medium">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="utilizador@exemplo.pt"
                  className="h-8 sm:h-9 text-xs sm:text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="pass" className="text-xs font-medium">Palavra-passe</Label>
                <div className="relative">
                  <Input
                    id="pass"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="h-8 sm:h-9 pr-9 text-xs sm:text-sm"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none transition-colors p-1"
                    aria-label={showPassword ? "Ocultar palavra-passe" : "Mostrar palavra-passe"}
                  >
                    {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full touch-target h-8 sm:h-9 text-xs sm:text-sm font-semibold" disabled={busy || !pronto}>
                {busy ? "A autenticar…" : "Entrar"}
              </Button>

              {/* Atalhos com credenciais do .env */}
              <div className="pt-2 border-t border-border/60">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 text-center sm:text-left">
                  Atalhos de Acesso (.env)
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    className="h-7 text-[11px] border-primary/40 text-primary hover:bg-primary/10 font-semibold justify-start truncate px-2"
                    onClick={() => {
                      setEmail("hevertoneduardoperes@gmail.com");
                      setPassword("@#Khen741963");
                      void entrarComCredenciais("hevertoneduardoperes@gmail.com", "@#Khen741963");
                    }}
                  >
                    <Crown className="size-3 mr-1 shrink-0" /> User GOD
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    className="h-7 text-[11px] justify-start truncate px-2"
                    onClick={() => {
                      setEmail("admin@prime.com");
                      setPassword("Admin@2026!");
                      void entrarComCredenciais("admin@prime.com", "Admin@2026!");
                    }}
                  >
                    <Shield className="size-3 mr-1 shrink-0" /> Admin
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    className="h-7 text-[11px] justify-start truncate px-2"
                    onClick={() => {
                      setEmail("gestor@prime.com");
                      setPassword("Gestor@2026!");
                      void entrarComCredenciais("gestor@prime.com", "Gestor@2026!");
                    }}
                  >
                    <Briefcase className="size-3 mr-1 shrink-0" /> Gestor
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    className="h-7 text-[11px] justify-start truncate px-2"
                    onClick={() => {
                      setEmail("estafeta@prime.com");
                      setPassword("Estafeta@2026!");
                      void entrarComCredenciais("estafeta@prime.com", "Estafeta@2026!");
                    }}
                  >
                    <Truck className="size-3 mr-1 shrink-0" /> Estafeta
                  </Button>
                </div>
              </div>

              <p className="text-[10px] text-muted-foreground text-center leading-normal pt-1">
                Sem registo público. Acessos atribuídos pela administração.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
