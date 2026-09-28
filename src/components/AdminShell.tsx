import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ChevronsLeft,
  ChevronsRight,
  Command as CommandIcon,
  Download,
  LogOut,
  Menu,
  Moon,
  Search,
  Share,
  Sun,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/domain";
import { GRUPOS_NAVEGACAO, itemAtivo, type ItemNavegacao } from "@/lib/navegacao";
import { useTema } from "@/lib/tema";
import { useInstalarPWA } from "@/lib/pwa";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { PageHeader, Modal, Logo } from "@/shared";
import { cn } from "@/lib/utils";

const CHAVE_RECOLHIDO = "pr.menu-recolhido";

/** Pesquisa sem acentos e sem distinção de maiúsculas (substring, não difusa). */
function normalizar(t: string) {
  return t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
function filtroPaleta(valor: string, pesquisa: string) {
  return normalizar(valor).includes(normalizar(pesquisa.trim())) ? 1 : 0;
}

type Contadores = { alertas: number; custosPendentes: number; ocorrenciasAbertas: number };

/** Contadores ao vivo apresentados junto aos itens do menu. */
function useContadores(ativo: boolean) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["nav-contadores"],
    enabled: ativo,
    refetchInterval: 60_000,
    queryFn: async (): Promise<Contadores> => {
      const [a, c, o] = await Promise.all([
        supabase
          .from("courier_alerts")
          .select("id", { count: "exact", head: true })
          .eq("estado", "aberto"),
        supabase
          .from("expenses")
          .select("id", { count: "exact", head: true })
          .eq("estado", "pendente")
          .eq("reembolsavel", true),
        supabase
          .from("incidents")
          .select("id", { count: "exact", head: true })
          .eq("estado", "aberta"),
      ]);
      return {
        alertas: a.count ?? 0,
        custosPendentes: c.count ?? 0,
        ocorrenciasAbertas: o.count ?? 0,
      };
    },
  });

  useEffect(() => {
    if (!ativo) return;
    const canal = supabase
      .channel("nav-contadores")
      .on("postgres_changes", { event: "*", schema: "public", table: "courier_alerts" }, () =>
        qc.invalidateQueries({ queryKey: ["nav-contadores"] }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () =>
        qc.invalidateQueries({ queryKey: ["nav-contadores"] }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "incidents" }, () =>
        qc.invalidateQueries({ queryKey: ["nav-contadores"] }),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(canal);
    };
  }, [ativo, qc]);

  return query.data ?? { alertas: 0, custosPendentes: 0, ocorrenciasAbertas: 0 };
}

function iniciais(nome: string) {
  return nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function AdminShell({
  titulo,
  descricao,
  acoes,
  children,
}: {
  titulo: string;
  descricao?: string;
  acoes?: ReactNode;
  children: ReactNode;
}) {
  const { nome, roles, user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [abertoMobile, setAbertoMobile] = useState(false);
  const [recolhido, setRecolhido] = useState(false);
  const [paleta, setPaleta] = useState(false);
  const [modalPwaAberto, setModalPwaAberto] = useState(false);
  const pwa = useInstalarPWA();
  const tema = useTema();
  const contadores = useContadores(!!user);

  async function instalarPwa() {
    if (pwa.disponivel) {
      const r = await pwa.instalar();
      if (r === "aceite") toast.success("Aplicação instalada no computador com sucesso!");
      return;
    }
    setModalPwaAberto(true);
  }

  const avatar = useQuery({
    queryKey: ["meu-avatar", user?.id],
    enabled: !!user,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("avatar_url")
        .eq("id", user!.id)
        .maybeSingle();
      return data?.avatar_url ?? null;
    },
  });

  useEffect(() => {
    setRecolhido(window.localStorage.getItem(CHAVE_RECOLHIDO) === "1");
  }, []);

  const alternarRecolhido = useCallback(() => {
    setRecolhido((v) => {
      window.localStorage.setItem(CHAVE_RECOLHIDO, v ? "0" : "1");
      return !v;
    });
  }, []);

  const grupos = useMemo(
    () =>
      GRUPOS_NAVEGACAO.map((g) => ({
        ...g,
        itens: g.itens.filter((i) => !i.papeis || i.papeis.some((p) => roles.includes(p))),
      })).filter((g) => g.itens.length > 0),
    [roles],
  );

  // Fecha o menu móvel ao navegar.
  useEffect(() => {
    setAbertoMobile(false);
  }, [pathname]);

  // Atalhos: Ctrl/Cmd+K abre a pesquisa; "g" seguido de uma tecla navega.
  useEffect(() => {
    let prefixo = false;
    let temporizador = 0;
    const emCampo = (el: EventTarget | null) => {
      const t = el as HTMLElement | null;
      if (!t) return false;
      const tag = t.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable;
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaleta((v) => !v);
        return;
      }
      if (emCampo(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "g") {
        prefixo = true;
        window.clearTimeout(temporizador);
        temporizador = window.setTimeout(() => (prefixo = false), 1200);
        return;
      }
      if (prefixo) {
        const item = grupos.flatMap((g) => g.itens).find((i) => i.tecla === e.key.toLowerCase());
        prefixo = false;
        if (item) {
          e.preventDefault();
          void navigate({ to: item.to });
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(temporizador);
    };
  }, [grupos, navigate]);

  useEffect(() => {
    function tratarKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && abertoMobile) {
        setAbertoMobile(false);
      }
    }
    window.addEventListener("keydown", tratarKeyDown);
    return () => window.removeEventListener("keydown", tratarKeyDown);
  }, [abertoMobile]);

  async function sair() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  const papel = roles.map((r) => ROLE_LABELS[r]).join(", ") || "Sem nível atribuído";
  const contadorDe = (item: ItemNavegacao) => (item.contador ? contadores[item.contador] : 0);

  const conteudoMenu = (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-full flex-col">
        {/* Marca + recolher */}
        <div
          className={cn(
            "flex items-center gap-2.5 px-3 pt-4 pb-3",
            recolhido ? "md:justify-center md:px-2" : "",
          )}
        >
          <Link
            to="/dashboard"
            className="flex min-w-0 items-center gap-2.5"
            aria-label="Prime Router — Painel"
          >
            <Logo size="sm" iconOnly={recolhido} variant="inverso" />
          </Link>
          <button
            type="button"
            onClick={() => setAbertoMobile(false)}
            aria-label="Fechar menu"
            className="ml-auto flex size-9 items-center justify-center rounded-md hover:bg-sidebar-accent md:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Pesquisa rápida */}
        <div className={cn("px-3 pb-3", recolhido && "md:px-2")}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => setPaleta(true)}
                className={cn(
                  "flex h-9 w-full items-center gap-2 rounded-md border border-sidebar-border bg-sidebar-accent/60 px-2.5 text-xs text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none",
                  recolhido && "md:justify-center md:px-0",
                )}
                aria-label="Pesquisa rápida (Ctrl+K)"
              >
                <Search className="size-4 shrink-0" />
                <span className={cn("flex-1 text-left", recolhido && "md:hidden")}>Ir para…</span>
                <kbd
                  className={cn(
                    "hidden items-center gap-0.5 rounded border border-sidebar-border px-1 font-mono text-[10px] opacity-70 sm:inline-flex",
                    recolhido && "md:hidden",
                  )}
                >
                  <CommandIcon className="size-2.5" />K
                </kbd>
              </button>
            </TooltipTrigger>
            {recolhido ? (
              <TooltipContent side="right">Pesquisa rápida · Ctrl+K</TooltipContent>
            ) : null}
          </Tooltip>
        </div>

        {/* Grupos */}
        <nav className="flex-1 overflow-y-auto px-3 pb-3" aria-label="Navegação principal">
          {grupos.map((g, gi) => (
            <div key={g.id} className={cn(gi > 0 && "mt-4")}>
              <p
                className={cn(
                  "eyebrow px-3 pb-1.5 text-sidebar-foreground/55",
                  recolhido && "md:sr-only",
                )}
              >
                {g.titulo}
              </p>
              {recolhido && gi > 0 ? (
                <div className="mx-auto mb-2 hidden h-px w-6 bg-sidebar-border md:block" />
              ) : null}
              <ul className="space-y-0.5">
                {g.itens.map((item) => {
                  const ativo = itemAtivo(item.to, pathname);
                  const n = contadorDe(item);
                  const ligacao = (
                    <Link
                      to={item.to}
                      aria-label={n > 0 ? `${item.label} (${n})` : item.label}
                      aria-current={ativo ? "page" : undefined}
                      className={cn(
                        "group relative flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none",
                        ativo
                          ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-elev-1"
                          : item.destaque
                            ? "border border-sidebar-border/60 bg-sidebar-accent/50 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                            : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                        recolhido && "md:justify-center md:px-0",
                      )}
                    >
                      <item.icon className="size-[18px] shrink-0" strokeWidth={ativo ? 2.25 : 2} />
                      <span className={cn("flex-1 truncate", recolhido && "md:hidden")}>
                        {item.label}
                      </span>
                      {n > 0 ? (
                        <span
                          className={cn(
                            "numeric-data inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] leading-5",
                            item.contador === "alertas"
                              ? "bg-destructive text-destructive-foreground"
                              : ativo
                                ? "bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground"
                                : "bg-sidebar-accent text-sidebar-foreground",
                            recolhido &&
                              "md:absolute md:top-1 md:right-1 md:min-w-4 md:px-1 md:text-[10px] md:leading-4",
                          )}
                          aria-label={`${n} pendente(s)`}
                        >
                          {n > 99 ? "99+" : n}
                        </span>
                      ) : null}
                    </Link>
                  );
                  return (
                    <li key={item.to}>
                      {recolhido ? (
                        <Tooltip>
                          <TooltipTrigger asChild>{ligacao}</TooltipTrigger>
                          <TooltipContent side="right" className="hidden md:block">
                            <span className="font-semibold">{item.label}</span>
                            <span className="block text-xs opacity-80">{item.descricao}</span>
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        ligacao
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Rodapé: utilizador, tema, sair */}
        <div className={cn("border-t border-sidebar-border p-3", recolhido && "md:p-2")}>
          <div className={cn("flex items-center gap-2.5", recolhido && "md:flex-col md:gap-2")}>
            <span
              className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sidebar-accent text-[11px] font-bold ring-1.5 ring-sidebar-border"
              aria-hidden="true"
            >
              {avatar.data ? (
                <img src={avatar.data} alt="" className="size-full object-cover" />
              ) : (
                iniciais(nome || "U") || "U"
              )}
            </span>
            <div className={cn("min-w-0 flex-1", recolhido && "md:hidden")}>
              <p className="truncate text-sm font-semibold">{nome || "Utilizador"}</p>
              <p className="truncate text-[11px] text-sidebar-foreground/65">{papel}</p>
            </div>
            <div className={cn("flex shrink-0 items-center gap-0.5", recolhido && "md:flex-col")}>
              {!pwa.instalada ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => void instalarPwa()}
                      aria-label="Instalar aplicação no computador (PWA)"
                      className="flex size-9 items-center justify-center rounded-md text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
                    >
                      <Download className="size-[18px]" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right">Instalar app no computador (PWA)</TooltipContent>
                </Tooltip>
              ) : null}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={tema.alternar}
                    aria-label={
                      tema.efetivo === "escuro" ? "Mudar para modo claro" : "Mudar para modo escuro"
                    }
                    className="flex size-9 items-center justify-center rounded-md text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
                  >
                    <span
                      className="t-icon-swap"
                      data-state={tema.efetivo === "escuro" ? "b" : "a"}
                    >
                      <Moon className="t-icon size-[18px]" data-icon="a" />
                      <Sun className="t-icon size-[18px]" data-icon="b" />
                    </span>
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {tema.efetivo === "escuro" ? "Modo claro" : "Modo escuro"}
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={sair}
                    aria-label="Terminar sessão"
                    className="flex size-9 items-center justify-center rounded-md text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
                  >
                    <LogOut className="size-[18px]" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">Terminar sessão</TooltipContent>
              </Tooltip>
            </div>
          </div>
          <button
            type="button"
            onClick={alternarRecolhido}
            aria-label={recolhido ? "Expandir menu" : "Recolher menu"}
            aria-pressed={recolhido}
            className={cn(
              "mt-2 hidden h-8 w-full items-center justify-center gap-2 rounded-md text-xs font-medium text-sidebar-foreground/65 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground md:flex",
            )}
          >
            {recolhido ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
            <span className={cn(recolhido && "md:hidden")}>Recolher</span>
          </button>
        </div>
      </div>
    </TooltipProvider>
  );

  return (
    <div
      className={cn(
        "min-h-screen bg-background md:grid md:transition-[grid-template-columns] md:duration-250 md:ease-[var(--t-ease)]",
        recolhido ? "md:grid-cols-[72px_1fr]" : "md:grid-cols-[256px_1fr]",
      )}
    >
      {/* Barra lateral (desktop) */}
      <aside
        className="hidden bg-sidebar text-sidebar-foreground print:hidden md:sticky md:top-0 md:block md:h-screen md:border-r md:border-sidebar-border"
        aria-label="Menu lateral"
      >
        {conteudoMenu}
      </aside>

      {/* Gaveta (telemóvel) */}
      <div
        className={cn(
          "fixed inset-0 z-40 md:hidden",
          abertoMobile ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!abertoMobile}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Fechar menu"
          onClick={() => setAbertoMobile(false)}
          className={cn(
            "absolute inset-0 bg-foreground/50 transition-opacity duration-250",
            abertoMobile ? "opacity-100" : "opacity-0",
          )}
        />
        <aside
          className={cn(
            "absolute inset-y-0 left-0 w-[280px] max-w-[85vw] bg-sidebar text-sidebar-foreground shadow-elev-2 transition-transform duration-300 ease-[var(--t-ease)]",
            abertoMobile ? "translate-x-0" : "-translate-x-full",
          )}
          aria-label="Menu lateral"
        >
          {conteudoMenu}
        </aside>
      </div>

      <div className="flex min-w-0 flex-col">
        <PageHeader
          titulo={titulo}
          descricao={descricao}
          acoes={acoes}
          antes={
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setAbertoMobile(true)}
                aria-label="Abrir menu"
                aria-expanded={abertoMobile}
              >
                <Menu className="size-5" />
              </Button>
              <Link to="/dashboard" className="md:hidden shrink-0" aria-label="Painel principal">
                <Logo size="sm" iconOnly />
              </Link>
            </div>
          }
        />
        <main className="min-w-0 flex-1 px-4 py-6 print:p-0 md:px-8">{children}</main>
      </div>

      <Dialog open={paleta} onOpenChange={setPaleta}>
        <DialogContent className="top-[12%] translate-y-0 overflow-hidden p-0 sm:max-w-xl">
          <DialogTitle className="sr-only">Pesquisa rápida</DialogTitle>
          <Command
            filter={filtroPaleta}
            className="[&_[cmdk-group-heading]]:eyebrow [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group]]:px-2 [&_[cmdk-item]]:h-10 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:rounded-md [&_[cmdk-item]_svg]:size-4"
          >
            <CommandInput placeholder="Ir para uma página ou executar uma ação…" />
            <CommandList className="max-h-[60vh] pb-2">
              <CommandEmpty>Sem resultados.</CommandEmpty>
              {grupos.map((g) => (
                <CommandGroup key={g.id} heading={g.titulo}>
                  {g.itens.map((item) => (
                    <CommandItem
                      key={item.to}
                      value={`${item.label} ${item.descricao}`}
                      onSelect={() => {
                        setPaleta(false);
                        void navigate({ to: item.to });
                      }}
                    >
                      <item.icon className="text-muted-foreground" />
                      <span className="flex-1">
                        {item.label}
                        <span className="ml-2 text-xs text-muted-foreground">{item.descricao}</span>
                      </span>
                      {item.tecla ? <CommandShortcut>g {item.tecla}</CommandShortcut> : null}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
              <CommandSeparator />
              <CommandGroup heading="Ações">
                <CommandItem
                  value="tema modo escuro claro"
                  onSelect={() => {
                    setPaleta(false);
                    tema.alternar();
                  }}
                >
                  {tema.efetivo === "escuro" ? (
                    <Sun className="text-muted-foreground" />
                  ) : (
                    <Moon className="text-muted-foreground" />
                  )}
                  {tema.efetivo === "escuro" ? "Mudar para modo claro" : "Mudar para modo escuro"}
                </CommandItem>
                <CommandItem
                  value="terminar sessão sair"
                  onSelect={() => {
                    setPaleta(false);
                    void sair();
                  }}
                >
                  <LogOut className="text-muted-foreground" />
                  Terminar sessão
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>

      <Modal
        aberto={modalPwaAberto}
        onAbertoChange={setModalPwaAberto}
        titulo={pwa.desktop ? "Instalar no computador / desktop" : "Instalar aplicação"}
        descricao="A aplicação funciona em janela própria independente do navegador com acesso rápido e modo offline."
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
                    setModalPwaAberto(false);
                    toast.success("Aplicação instalada com sucesso!");
                  }
                }}
              >
                Instalar agora
              </Button>
            ) : null}
            <Button variant="outline" size="sm" onClick={() => setModalPwaAberto(false)} className="ml-auto">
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
                No Chrome ou Edge, repare no <strong>ícone de instalação (⤓ ou monitor)</strong> à direita na barra de endereços (URL).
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
                Confirme em <strong>Instalar</strong>. A aplicação abrirá como janela nativa no seu ambiente de trabalho com o ícone oficial.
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
                <strong>Partilhar</strong> na barra do Safari.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                2
              </span>
              <span>
                Selecione <strong>Adicionar ao ecrã principal</strong>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                3
              </span>
              <span>
                Toque em <strong>Adicionar</strong> para concluir.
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
                Abra o menu do navegador (<strong>⋮</strong>) no topo direito.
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
                Confirme a instalação para criar o atalho com ícone próprio.
              </span>
            </li>
          </ol>
        )}
      </Modal>
    </div>
  );
}
