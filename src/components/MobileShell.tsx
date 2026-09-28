import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  BarChart3,
  Clock,
  Download,
  Euro,
  LayoutDashboard,
  LogOut,
  MapPin,
  PackageOpen,
  ReceiptText,
  Share,
  Siren,
  WifiOff,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useGeolocalizacao } from "@/lib/useGeolocalizacao";
import { enviarPosicao, sincronizarFila, tamanhoFila } from "@/lib/offline";
import { useAuth } from "@/lib/auth";
import { useMeuPerfil } from "@/lib/useMeuPerfil";
import { useInstalarPWA } from "@/lib/pwa";
import { useTema } from "@/lib/tema";
import { ConfirmDialog, ContextoMovel, Modal } from "@/shared";
import { AlertaModal } from "@/components/estafeta/AlertaModal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Logo } from "@/shared";

const tabs = [
  { to: "/app/ponto", label: "Ponto", icon: Clock, exact: false },
  { to: "/app/carga", label: "Carga", icon: PackageOpen, exact: false },
  { to: "/app", label: "Rota", icon: MapPin, exact: true },
  { to: "/app/custos", label: "Custos", icon: Euro, exact: false },
  { to: "/app/resumo", label: "Resumo", icon: BarChart3, exact: false },
] as const;

function BotaoCabecalho({
  label,
  onClick,
  children,
  tom,
  ativo,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  tom?: "perigo";
  ativo?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "flex size-9 sm:size-10 items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none",
        tom === "perigo"
          ? "bg-destructive text-destructive-foreground shadow-elev-1 hover:bg-destructive/90"
          : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-foreground",
        ativo && "bg-sidebar-accent text-sidebar-foreground",
      )}
    >
      {children}
    </button>
  );
}

/** Cabeçalho e rodapé da app do estafeta (ícones no topo, cinco separadores em baixo). */
export function MobileShell({
  titulo,
  children,
  acoes,
}: {
  titulo: string;
  children: ReactNode;
  acoes?: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, isGestor } = useAuth();
  const perfil = useMeuPerfil();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { posicao } = useGeolocalizacao();
  const ultimoEnvio = useRef(0);
  const pwa = useInstalarPWA();
  const tema = useTema();

  const [alertaAberto, setAlertaAberto] = useState(false);
  const [sairAberto, setSairAberto] = useState(false);
  const [aSair, setASair] = useState(false);
  const [instrucoesIos, setInstrucoesIos] = useState(false);
  const [online, setOnline] = useState(true);
  const [pendentes, setPendentes] = useState(0);
  const [bannerDispensado, setBannerDispensado] = useState(false);

  useEffect(() => {
    if (!posicao || Date.now() - ultimoEnvio.current < 5000) return;
    ultimoEnvio.current = Date.now();
    void enviarPosicao(posicao.lat, posicao.lng, posicao.precisao);
  }, [posicao]);

  useEffect(() => {
    const ler = () => {
      setOnline(navigator.onLine);
      setPendentes(tamanhoFila());
    };
    ler();
    const aoVoltar = async () => {
      ler();
      const n = await sincronizarFila();
      if (n) {
        toast.success(`${n} registo(s) sincronizado(s).`);
        void queryClient.invalidateQueries();
      }
      ler();
    };
    window.addEventListener("online", aoVoltar);
    window.addEventListener("offline", ler);
    window.addEventListener("ctt-fila", ler);
    return () => {
      window.removeEventListener("online", aoVoltar);
      window.removeEventListener("offline", ler);
      window.removeEventListener("ctt-fila", ler);
    };
  }, [queryClient]);

  async function sair() {
    setASair(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  async function instalar() {
    if (pwa.disponivel) {
      const r = await pwa.instalar();
      if (r === "aceite") toast.success("Prime Router instalado no ecrã inicial.");
      return;
    }
    setInstrucoesIos(true);
  }

  const mostrarInstalar = !pwa.instalada;
  const telefoneEmpresa = perfil.data?.empresa?.telefone ?? null;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="header-floating bg-sidebar text-sidebar-foreground border-b border-sidebar-border">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-1.5 px-3 py-1.5">
          <Link
            to="/app"
            aria-label="Prime Router — Rota do dia"
            className="flex size-9 sm:size-10 shrink-0 items-center justify-center rounded-md hover:bg-sidebar-accent/50 transition-colors"
          >
            <Logo size="sm" iconOnly variant="inverso" />
          </Link>
          <nav className="flex items-center gap-1" aria-label="Ações rápidas">
            <BotaoCabecalho
              label="Enviar alerta à empresa"
              onClick={() => setAlertaAberto(true)}
              tom="perigo"
            >
              <Siren className="size-5" />
            </BotaoCabecalho>
            {mostrarInstalar ? (
              <BotaoCabecalho
                label={pwa.desktop ? "Instalar a app no computador (PWA)" : "Instalar a app no telemóvel (PWA)"}
                onClick={() => void instalar()}
              >
                <Download className="size-5" />
              </BotaoCabecalho>
            ) : null}
            <BotaoCabecalho
              label={tema.efetivo === "escuro" ? "Mudar para modo claro" : "Mudar para modo escuro"}
              onClick={tema.alternar}
            >
              <span className="t-icon-swap" data-state={tema.efetivo === "escuro" ? "b" : "a"}>
                <Moon className="t-icon size-5" data-icon="a" />
                <Sun className="t-icon size-5" data-icon="b" />
              </span>
            </BotaoCabecalho>
            {/* Exclusivo para User GOD e empresa contratante/gestores em homologação para alternar ao painel. Oculto para estafetas operacionais. */}
            {isGestor ? (
              <Link
                to="/dashboard"
                aria-label="Painel de gestão"
                title="Painel de gestão"
                className="flex size-9 sm:size-10 items-center justify-center rounded-md text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
              >
                <LayoutDashboard className="size-5" />
              </Link>
            ) : null}
            <BotaoCabecalho label="Terminar sessão" onClick={() => setSairAberto(true)}>
              <LogOut className="size-5" />
            </BotaoCabecalho>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-20">
        <div className="sticky top-[47px] sm:top-[51px] z-20 -mx-4 mb-3 border-b border-border/60 bg-background/95 px-4 py-2.5 backdrop-blur-md transition-shadow">
          <div className="flex items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg sm:text-xl font-bold leading-tight">{titulo}</h1>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] sm:text-xs text-muted-foreground">
                {!online ? (
                  <>
                    <WifiOff className="size-3.5 text-warning-foreground dark:text-warning" /> Sem
                    rede — os registos ficam guardados no telemóvel
                  </>
                ) : pendentes > 0 ? (
                  <>
                    <span className="size-2 rounded-full bg-warning" aria-hidden="true" /> {pendentes}{" "}
                    registo(s) por sincronizar
                  </>
                ) : (
                  (perfil.data?.perfil?.nome ?? "Estafeta")
                )}
              </p>
            </div>
            {acoes ? <div className="flex shrink-0 items-center gap-1.5">{acoes}</div> : null}
          </div>
        </div>
        {mostrarInstalar && !bannerDispensado ? (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Download className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-xs text-foreground truncate">
                  {pwa.desktop ? "Instalar Prime Router no computador" : "Instalar a aplicação Prime Router"}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  Ícone próprio, ecrã inteiro e funcionamento offline
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button size="sm" className="h-7 text-xs px-3" onClick={() => void instalar()}>
                Instalar
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-7 text-muted-foreground hover:text-foreground"
                onClick={() => setBannerDispensado(true)}
                title="Dispensar aviso"
                aria-label="Dispensar aviso de instalação"
              >
                <X className="size-3.5" />
              </Button>
            </div>
          </div>
        ) : null}
        <ContextoMovel.Provider value={true}>{children}</ContextoMovel.Provider>
      </main>

      <nav
        className="fixed right-0 bottom-0 left-0 z-30 border-t border-border bg-card/95 backdrop-blur-md print:hidden"
        aria-label="Navegação da app"
      >
        <div className="pb-safe mx-auto flex w-full max-w-2xl items-center justify-around px-1 py-1">
          {tabs.map((t) => {
            const ativo = t.exact ? pathname === t.to : pathname.startsWith(t.to);
            const central = t.to === "/app";
            return (
              <Link
                key={t.to}
                to={t.to}
                aria-label={t.label}
                title={t.label}
                aria-current={ativo ? "page" : undefined}
                className={cn(
                  "touch-target relative flex flex-1 items-center justify-center py-2 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  ativo ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0 h-0.5 w-6 rounded-b-full bg-primary transition-transform duration-200",
                    ativo ? "scale-x-100" : "scale-x-0",
                  )}
                  aria-hidden="true"
                />
                {central ? (
                  <span
                    className={cn(
                      "flex size-10 items-center justify-center rounded-full transition-colors shadow-elev-1",
                      ativo
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground hover:bg-muted/80",
                    )}
                  >
                    <t.icon className="size-5" />
                  </span>
                ) : (
                  <span
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg transition-colors",
                      ativo ? "bg-primary/10 text-primary" : "hover:bg-muted/50",
                    )}
                  >
                    <t.icon className="size-5" />
                  </span>
                )}
                <span className="sr-only">{t.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {user ? (
        <AlertaModal
          aberto={alertaAberto}
          onAbertoChange={setAlertaAberto}
          userId={user.id}
          posicao={posicao}
          telefoneEmpresa={telefoneEmpresa}
        />
      ) : null}

      <ConfirmDialog
        aberto={sairAberto}
        onAbertoChange={setSairAberto}
        titulo="Terminar sessão?"
        descricao={
          pendentes > 0
            ? `Tem ${pendentes} registo(s) por sincronizar. Ficam guardados neste telemóvel e são enviados quando voltar a entrar com rede.`
            : "Vai precisar do e-mail e da palavra-passe para voltar a entrar."
        }
        textoConfirmar="Terminar sessão"
        aProcessar={aSair}
        onConfirmar={sair}
      />

      <Modal
        aberto={instrucoesIos}
        onAbertoChange={setInstrucoesIos}
        titulo={pwa.desktop ? "Instalar no computador / desktop" : "Instalar no ecrã inicial"}
        descricao="A app funciona em janela própria independente do navegador e opera em modo offline."
        largura="sm"
        rodape={
          <div className="flex w-full items-center justify-between gap-2">
            {pwa.disponivel ? (
              <Button
                variant="default"
                size="sm"
                onClick={async () => {
                  const r = await pwa.instalar();
                  if (r === "aceite") {
                    setInstrucoesIos(false);
                    toast.success("Aplicação instalada com sucesso!");
                  }
                }}
              >
                Instalar agora
              </Button>
            ) : null}
            <Button variant="outline" size="sm" onClick={() => setInstrucoesIos(false)} className="ml-auto">
              Fechar
            </Button>
          </div>
        }
      >
        {pwa.desktop ? (
          <ol className="space-y-3 text-sm">
            <li className="flex gap-3">
              <span className="numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                1
              </span>
              <span>
                No Chrome ou Edge, clique no <strong>ícone de instalação (⤓ ou monitor)</strong> à direita na barra de endereços (URL).
              </span>
            </li>
            <li className="flex gap-3">
              <span className="numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                2
              </span>
              <span>
                Ou clique no menu do navegador (<strong>⋮</strong> ou <strong>⋯</strong>) &gt; <strong>Guardar e partilhar</strong> &gt; <strong>Instalar Prime Router</strong>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                3
              </span>
              <span>
                Confirme em <strong>Instalar</strong>. A aplicação abrirá como janela nativa no seu ambiente de trabalho.
              </span>
            </li>
          </ol>
        ) : pwa.ios ? (
          <ol className="space-y-3 text-sm">
            <li className="flex gap-3">
              <span className="numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                1
              </span>
              <span>
                Toque no botão <Share className="mx-0.5 inline size-4 align-text-bottom text-primary" />{" "}
                <strong>Partilhar</strong> na barra de ferramentas do Safari.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                2
              </span>
              <span>
                Desça a lista e selecione <strong>Adicionar ao ecrã principal</strong>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                3
              </span>
              <span>
                Toque em <strong>Adicionar</strong> no canto superior direito para concluir.
              </span>
            </li>
          </ol>
        ) : (
          <ol className="space-y-3 text-sm">
            <li className="flex gap-3">
              <span className="numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                1
              </span>
              <span>
                Abra o menu do navegador (<strong>⋮</strong>) no canto superior direito do telemóvel ou tablet.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                2
              </span>
              <span>
                Selecione <strong>Instalar aplicação</strong> ou <strong>Adicionar ao ecrã principal</strong>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                3
              </span>
              <span>
                Confirme a instalação. O ícone da app surgirá no menu do seu dispositivo.
              </span>
            </li>
          </ol>
        )}
      </Modal>
    </div>
  );
}
