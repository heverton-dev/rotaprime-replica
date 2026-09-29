import { createFileRoute } from "@tanstack/react-router";
import {
  InlineEditField,
  StatusBadge,
  Modal,
  FilterBar,
  FiltroSelect,
  SearchInput,
  KpiStrip,
  Paginacao,
  BotaoExportarPdf,
  exportarRelatorioPdf,
  usePaginacao,
  AcoesCabecalho,
  type FiltroAtivo,
} from "@/shared";
import { useRef, useState, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2, RefreshCw, Eye, MapPin, Truck, BadgeEuro, ShieldCheck, FileText, AlertTriangle, Plus, FileDown } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { registrarAuditoria } from "@/lib/audit";
import { AdminShell } from "@/components/AdminShell";
import {
  avaliarConformidadeEstafeta,
  extrairValidadesPerfil,
  LABELS_DOCUMENTOS,
  type TipoDocumentoEstafeta,
} from "@/lib/estafetas/validadeDocumentos";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ROLE_LABELS, TIME_TIPOS, hora } from "@/lib/domain";
import { useAuth } from "@/lib/auth";
import { useSubscription } from "@/lib/subscription";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";

export const Route = createFileRoute("/_authenticated/estafetas")({
  head: () => ({
    meta: [
      { title: "Estafetas" },
      { name: "description", content: "Cadastro de estafetas, base operacional e níveis." },
    ],
  }),
  component: Estafetas,
});

function Estafetas() {
  const qc = useQueryClient();
  const { isGod } = useAuth();
  const subscription = useSubscription();
  const [modalUpgradeAberto, setModalUpgradeAberto] = useState(false);
  const [motivoUpgrade, setMotivoUpgrade] = useState("");
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
  const [abertoNovo, setAbertoNovo] = useState(false);
  const [novoEmail, setNovoEmail] = useState("");
  const [novoNome, setNovoNome] = useState("");
  const [novaSenha, setNovaSenha] = useState("");

  const perfis = useQuery({
    queryKey: ["perfis-detalhe"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("nome");
      if (error) throw error;
      return data;
    },
  });

  const veiculos = useQuery({
    queryKey: ["veiculos-estafeta-select"],
    queryFn: async () => {
      const { data, error } = await supabase.from("vehicles").select("id, matricula, marca, modelo").order("matricula");
      if (error) throw error;
      return data ?? [];
    },
  });

  const zonas = useQuery({
    queryKey: ["zonas-estafeta-select"],
    queryFn: async () => {
      const { data, error } = await supabase.from("zones").select("id, nome").order("nome");
      if (error) return [];
      return data ?? [];
    },
  });

  const papeis = useQuery({
    queryKey: ["papeis"],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("user_id, role");
      if (error) throw error;
      return data;
    },
  });

  const pontos = useQuery({
    queryKey: ["ponto-hoje"],
    queryFn: async () => {
      const inicio = new Date();
      inicio.setHours(0, 0, 0, 0);
      const { data, error } = await supabase
        .from("time_entries")
        .select("user_id, tipo, created_at")
        .gte("created_at", inicio.toISOString())
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });

  const guardar = useMutation({
    mutationFn: async (v: { id: string; campos: Record<string, unknown> }) => {
      const { error } = await supabase
        .from("profiles")
        .update(v.campos as never)
        .eq("id", v.id);
      if (error) throw error;

      void registrarAuditoria({
        tabela: "profiles",
        registro_id: v.id,
        acao: "UPDATE",
        dados_novos: v.campos,
      });
    },
    onSuccess: () => {
      toast.success("Cadastro atualizado.");
      void qc.invalidateQueries({ queryKey: ["perfis-detalhe"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const criarEstafeta = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("create-estafeta", {
        body: { email: novoEmail, password: novaSenha, nome: novoNome },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      toast.success("Estafeta criado com sucesso! O perfil estará na lista em breve.");
      setAbertoNovo(false);
      setNovoEmail("");
      setNovoNome("");
      setNovaSenha("");
      void qc.invalidateQueries({ queryKey: ["perfis-detalhe"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const selecionado = perfis.data?.find((p) => p.id === selecionadoId);

  // Filtros e pesquisa
  const [pesquisa, setPesquisa] = useState("");
  const [filtroAtivo, setFiltroAtivo] = useState("todos");
  const [filtroPapel, setFiltroPapel] = useState("todos");
  const [filtroDocs, setFiltroDocs] = useState("todos");

  const conformidades = useMemo(() => {
    const map = new Map<string, ReturnType<typeof avaliarConformidadeEstafeta>>();
    (perfis.data ?? []).forEach((p) => {
      map.set(
        p.id,
        avaliarConformidadeEstafeta(
          p.id,
          p.nome || "Estafeta",
          extrairValidadesPerfil(p as Record<string, unknown>)
        )
      );
    });
    return map;
  }, [perfis.data]);

  const totalComAlertaDocs = Array.from(conformidades.values()).filter(
    (c) => c.alertaCritico || c.totalAExpirar > 0
  ).length;

  const perfisFiltrados = (perfis.data ?? []).filter((p) => {
    const roles = (papeis.data ?? []).filter((r) => r.user_id === p.id).map((r) => r.role);
    const conf = conformidades.get(p.id);
    const matchTexto =
      !pesquisa.trim() ||
      (p.nome && p.nome.toLowerCase().includes(pesquisa.toLowerCase().trim())) ||
      (p.telefone && p.telefone.toLowerCase().includes(pesquisa.toLowerCase().trim())) ||
      (p.base && p.base.toLowerCase().includes(pesquisa.toLowerCase().trim()));
    const matchAtivo =
      filtroAtivo === "todos" ||
      (filtroAtivo === "ativo" && p.ativo) ||
      (filtroAtivo === "inativo" && !p.ativo);
    const matchPapel = filtroPapel === "todos" || roles.includes(filtroPapel);
    const matchDocs =
      filtroDocs === "todos" ||
      (filtroDocs === "conforme" && conf?.conforme) ||
      (filtroDocs === "alerta" && (conf?.alertaCritico || (conf?.totalAExpirar ?? 0) > 0));
    return matchTexto && matchAtivo && matchPapel && matchDocs;
  });

  const paginacao = usePaginacao(perfisFiltrados, 10);

  // KPIs
  const totalEquipa = perfis.data?.length ?? 0;
  const ativos = (perfis.data ?? []).filter((p) => p.ativo).length;
  const inativos = totalEquipa - ativos;
  const comPontoHoje = new Set((pontos.data ?? []).map((pt) => pt.user_id)).size;

  const filtrosAtivos: FiltroAtivo[] = [];
  if (pesquisa.trim()) {
    filtrosAtivos.push({
      id: "pesquisa",
      label: `Pesquisa: ${pesquisa}`,
      onRemover: () => setPesquisa(""),
    });
  }
  if (filtroAtivo !== "todos") {
    filtrosAtivos.push({
      id: "ativo",
      label: `Estado: ${filtroAtivo === "ativo" ? "Ativos" : "Inativos"}`,
      onRemover: () => setFiltroAtivo("todos"),
    });
  }
  if (filtroPapel !== "todos") {
    filtrosAtivos.push({
      id: "papel",
      label: `Nível: ${ROLE_LABELS[filtroPapel as keyof typeof ROLE_LABELS] ?? filtroPapel}`,
      onRemover: () => setFiltroPapel("todos"),
    });
  }
  if (filtroDocs !== "todos") {
    filtrosAtivos.push({
      id: "docs",
      label: `Documentos: ${filtroDocs === "conforme" ? "100% Conformes" : "Com Alertas/Vencidos"}`,
      onRemover: () => setFiltroDocs("todos"),
    });
  }

  const limparFiltros = () => {
    setPesquisa("");
    setFiltroAtivo("todos");
    setFiltroPapel("todos");
    setFiltroDocs("todos");
  };

  const exportarPdf = async () => {
    await exportarRelatorioPdf({
      titulo: "Relatório de Colaboradores e Estafetas",
      subtitulo: `Total: ${perfisFiltrados.length} colaboradores filtrados (com auditoria de conformidade documental)`,
      kpis: [
        { label: "Total Registados", valor: totalEquipa },
        { label: "Ativos", valor: ativos },
        { label: "Alertas Documentos", valor: totalComAlertaDocs },
        { label: "Ponto Registado Hoje", valor: comPontoHoje },
      ],
      colunas: ["Nome", "Níveis / Perfis", "Base Operacional", "Telefone", "Validade Docs", "Último Ponto", "Estado"],
      linhas: perfisFiltrados.map((p) => {
        const roles = (papeis.data ?? []).filter((r) => r.user_id === p.id);
        const registos = (pontos.data ?? []).filter((t) => t.user_id === p.id);
        const conf = conformidades.get(p.id);
        const ultimo = registos[registos.length - 1];
        const papelStr = roles.map((r) => ROLE_LABELS[r.role as keyof typeof ROLE_LABELS]).join(", ") || "Sem nível";
        const pontoStr = ultimo ? `${TIME_TIPOS[ultimo.tipo as keyof typeof TIME_TIPOS] ?? ultimo.tipo} às ${hora(ultimo.created_at)}` : "Sem registo";
        const docsStr = conf?.alertaCritico ? "Alerta Crítico" : conf?.totalAExpirar ? "A Expirar (<30d)" : "Conforme";
        return [
          p.nome || "Sem nome",
          papelStr,
          p.base || "Base não definida",
          p.telefone || "—",
          docsStr,
          pontoStr,
          p.ativo ? "Ativo" : "Inativo",
        ];
      }),
      nomeArquivo: "equipa-estafetas",
    });
  };

  return (
    <AdminShell
      titulo="Estafetas"
      descricao="Cadastro, base operacional, níveis de acesso e ponto do dia."
      acoes={
        <AcoesCabecalho
          principal={{
            label: "Adicionar Estafeta",
            icone: <Plus className="size-4" />,
            onClick: () => {
              if (subscription.isLimitReached) {
                setMotivoUpgrade(
                  `Atingiu o limite de ${subscription.maxEstafetas} estafetas do Plano ${subscription.plano.toUpperCase()}. Atualize para o Plano PRO para cadastrar mais motoristas.`
                );
                setModalUpgradeAberto(true);
              } else {
                setAbertoNovo(true);
              }
            },
          }}
          secundarias={[
            {
              label: "Atualizar",
              icone: <RefreshCw className="size-4 text-primary" />,
              onClick: () => void perfis.refetch(),
            },
            {
              label: "Exportar PDF",
              icone: <FileDown className="size-4 text-primary" />,
              onClick: () => {
                if (!subscription.podeExportarPdf) {
                  setMotivoUpgrade(
                    "A exportação corporativa de relatórios e comprovativos em PDF com carimbo e hash SHA-256 é exclusiva do Plano PRO."
                  );
                  setModalUpgradeAberto(true);
                  return;
                }
                void exportarPdf();
              },
            },
          ]}
        />
      }
    >
      <UpgradeModal
        open={modalUpgradeAberto}
        onOpenChange={setModalUpgradeAberto}
        motivo={motivoUpgrade}
        onSelecionarPlano={(p) => {
          if (isGod) {
            void subscription.alterarPlano.mutate({ plano: p });
          } else {
            toast.info("Solicitação de upgrade registrada. Entre em contato com o suporte ou gestor da conta.");
          }
        }}
      />

      <Modal
        aberto={abertoNovo}

        onAbertoChange={setAbertoNovo}
        titulo="Criar Acesso Corporativo"
        variante="painel"
        rodape={
          <>
            <Button variant="outline" onClick={() => setAbertoNovo(false)} disabled={criarEstafeta.isPending}>
              Cancelar
            </Button>
            <Button onClick={() => criarEstafeta.mutate()} disabled={!novoEmail || !novaSenha || !novoNome || criarEstafeta.isPending}>
              Criar Estafeta
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            A empresa definirá a credencial temporária. Por lei (GDPR), o estafeta será obrigado a alterá-la no primeiro acesso.
          </p>
          <div className="space-y-1.5">
            <Label htmlFor="n-nome">Nome do Estafeta</Label>
            <Input id="n-nome" value={novoNome} onChange={(e) => setNovoNome(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="n-email">Email Corporativo ou Pessoal</Label>
            <Input id="n-email" type="email" value={novoEmail} onChange={(e) => setNovoEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="n-senha">Senha Temporária</Label>
            <Input id="n-senha" type="password" value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} />
          </div>
        </div>
      </Modal>

      {/* 1. Filtros no topo */}
      <FilterBar ativos={filtrosAtivos} onLimpar={limparFiltros}>
        <SearchInput
          placeholder="Pesquisar nome, telefone, base…"
          valor={pesquisa}
          onChange={setPesquisa}
        />
        <FiltroSelect
          rotulo="Estado"
          valor={filtroAtivo}
          onChange={setFiltroAtivo}
          opcoes={[
            { valor: "todos", label: "Todos os estados" },
            { valor: "ativo", label: "Ativos" },
            { valor: "inativo", label: "Inativos" },
          ]}
        />
        <FiltroSelect
          rotulo="Nível"
          valor={filtroPapel}
          onChange={setFiltroPapel}
          opcoes={[
            { valor: "todos", label: "Todos os níveis" },
            ...Object.entries(ROLE_LABELS).map(([val, label]) => ({ valor: val, label })),
          ]}
        />
        <FiltroSelect
          rotulo="Documentação"
          valor={filtroDocs}
          onChange={setFiltroDocs}
          opcoes={[
            { valor: "todos", label: "Todos os estafetas" },
            { valor: "conforme", label: "100% Conforme" },
            { valor: "alerta", label: "Alertas / Expirados" },
          ]}
        />
      </FilterBar>

      {/* 2. Cards de KPI */}
      <div className="mb-4">
        <KpiStrip
          ariaLabel="Indicadores da equipa"
          itens={[
            {
              label: `Plano ${subscription.plano.toUpperCase()}`,
              valor: `${subscription.totalEstafetas}/${subscription.maxEstafetas} Vagas`,
              tone: subscription.isLimitReached
                ? "danger"
                : subscription.estafetasRestantes <= 1
                ? "warning"
                : "info",
            },
            { label: "Total Registados", valor: String(totalEquipa) },
            { label: "Ativos", valor: String(ativos), tone: "success" },
            {
              label: "Docs a Expirar (<30d)",
              valor: String(totalComAlertaDocs),
              tone: totalComAlertaDocs > 0 ? "warning" : "success",
            },
            { label: "Ponto Hoje", valor: String(comPontoHoje), tone: "info" },
          ]}
        />
      </div>

      {/* 3. Tabela de Estafetas Padronizada com Paginação */}
      <div className="rounded-md border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Foto</TableHead>
              <TableHead>Estafeta e Permissões</TableHead>
              <TableHead>Base / Contacto</TableHead>
              <TableHead>Documentos</TableHead>
              <TableHead>Ponto Atual</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Ação</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginacao.visiveis.map((p) => {
              const roles = (papeis.data ?? []).filter((r) => r.user_id === p.id);
              const registos = (pontos.data ?? []).filter((t) => t.user_id === p.id);
              const conf = conformidades.get(p.id);
              const ultimo = registos[registos.length - 1];
              
              const iniciais = (p.nome || "E").split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase();

              return (
                <TableRow key={p.id} className="hover:bg-accent/50 cursor-pointer" onClick={() => setSelecionadoId(p.id)}>
                  <TableCell>
                    <Avatar className="h-10 w-10 border border-border">
                      <AvatarImage src={p.avatar_url ?? undefined} />
                      <AvatarFallback>{iniciais}</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell>
                     <p className="font-semibold">{p.nome || "Sem nome"}</p>
                     <p className="text-xs text-muted-foreground mt-1">
                        {roles.map((r) => ROLE_LABELS[r.role as keyof typeof ROLE_LABELS]).join(", ") || "Sem nível atribuído"}
                     </p>
                  </TableCell>
                  <TableCell>
                     <p className="text-sm">{p.base || "Base não definida"}</p>
                     <p className="text-xs text-muted-foreground">{p.telefone || "Sem telefone"}</p>
                  </TableCell>
                  <TableCell>
                    {conf?.alertaCritico ? (
                      <StatusBadge label="Alerta Crítico" tone="destructive" />
                    ) : conf && conf.totalAExpirar > 0 ? (
                      <StatusBadge label={`${conf.totalAExpirar} a expirar`} tone="warning" />
                    ) : (
                      <StatusBadge label="Conforme" tone="success" />
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {ultimo
                        ? `${TIME_TIPOS[ultimo.tipo as keyof typeof TIME_TIPOS] ?? ultimo.tipo} às ${hora(ultimo.created_at)}`
                        : "Sem registo"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge label={p.ativo ? "Ativo" : "Inativo"} tone={p.ativo ? "success" : "muted"} />
                  </TableCell>
                  <TableCell className="text-right">
                     <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setSelecionadoId(p.id); }}>
                        <Eye className="size-4 text-muted-foreground" />
                     </Button>
                  </TableCell>
                </TableRow>
              );
            })}
            {perfisFiltrados.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                  Nenhum colaborador encontrado para os filtros selecionados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {perfisFiltrados.length > 0 && <Paginacao estado={paginacao} />}
      </div>

      <Sheet open={!!selecionadoId} onOpenChange={(v) => !v && setSelecionadoId(null)}>
         <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
            <SheetHeader className="mb-4">
               <SheetTitle>Ficha do Estafeta</SheetTitle>
               <SheetDescription>Todos os dados, permissões e configurações deste estafeta.</SheetDescription>
            </SheetHeader>
            {selecionado && (
              <div className="space-y-6 pb-10">

                {/* —— IDENTIFICAÇÃO —— */}
                <FotografiaPerfil
                  id={selecionado.id}
                  nome={selecionado.nome || "Estafeta"}
                  foto={selecionado.avatar_url}
                  onGuardar={(foto) => guardar.mutate({ id: selecionado.id, campos: { avatar_url: foto } })}
                />

                <div className="space-y-3">
                  <InlineEditField label="Nome completo" valor={selecionado.nome ?? ""} onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { nome: v } })} />
                  <InlineEditField label="Telefone" valor={selecionado.telefone ?? ""} onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { telefone: v } })} />
                  <InlineEditField label="Carta de condução (Nº)" valor={selecionado.carta_conducao ?? ""} onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { carta_conducao: v } })} />
                  <InlineEditField label="NIF" valor={selecionado.nif ?? ""} onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { nif: v } })} />
                </div>

                <Separator />

                {/* —— CONFORMIDADE DOCUMENTAL & IMT —— */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="size-3.5" /> Conformidade Documental (IMT & Segurança)
                  </p>
                  {(() => {
                    const conf = conformidades.get(selecionado.id);
                    const validades = extrairValidadesPerfil(selecionado as Record<string, unknown>);
                    const docsList: TipoDocumentoEstafeta[] = [
                      "carta_conducao",
                      "seguro_trabalho",
                      "comprovativo_morada",
                      "registo_criminal",
                    ];

                    return (
                      <div className="space-y-2 rounded-lg border border-border p-3 bg-muted/20">
                        {docsList.map((tipo) => {
                          const status = conf?.documentos.find((d) => d.tipo === tipo);
                          const rotulo = LABELS_DOCUMENTOS[tipo];
                          const valorAtual = validades[tipo] ?? "";

                          return (
                            <div key={tipo} className="flex items-center justify-between text-xs py-1.5 border-b border-border/50 last:border-0">
                              <div className="space-y-0.5 max-w-[200px]">
                                <span className="font-semibold text-foreground">{rotulo}</span>
                                <p className="text-[11px] text-muted-foreground leading-tight">
                                  {status?.mensagem || "Não verificado"}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <StatusBadge
                                  label={
                                    status?.estado === "valido"
                                      ? "Válido"
                                      : status?.estado === "a_expirar"
                                      ? "A Expirar"
                                      : status?.estado === "expirado"
                                      ? "Expirado"
                                      : "Pendente"
                                  }
                                  tone={
                                    status?.estado === "valido"
                                      ? "success"
                                      : status?.estado === "a_expirar"
                                      ? "warning"
                                      : "destructive"
                                  }
                                />
                                <input
                                  type="date"
                                  value={valorAtual}
                                  onChange={(e) => {
                                    const custosAtuais = ((selecionado.custos_reembolsaveis as Record<string, unknown>) || {});
                                    const validadesAtuais = ((custosAtuais.validades as Record<string, unknown>) || {});
                                    const novosCustos = {
                                      ...custosAtuais,
                                      validades: {
                                        ...validadesAtuais,
                                        [tipo]: e.target.value || null,
                                      },
                                    };
                                    guardar.mutate({
                                      id: selecionado.id,
                                      campos: { custos_reembolsaveis: novosCustos },
                                    });
                                  }}
                                  className="rounded border border-input bg-background px-1.5 py-0.5 text-xs font-mono"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                <Separator />

                {/* —— BASE E ZONA —— */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="size-3.5" /> Base e Zona
                  </p>
                  <InlineEditField label="Morada da base operacional" valor={selecionado.base ?? ""} onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { base: v } })} />
                  <InlineEditField label="Morada da residência" valor={selecionado.residencia_endereco ?? ""} onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { residencia_endereco: v } })} />

                  <div className="space-y-1.5">
                    <Label>Tipo de Base (pernoite)</Label>
                    <Select value={selecionado.base_tipo ?? "empresa"} onValueChange={(v) => guardar.mutate({ id: selecionado.id, campos: { base_tipo: v } })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="empresa">Empresa (parte da empresa)</SelectItem>
                        <SelectItem value="casa">Casa (pernoita em casa)</SelectItem>
                        <SelectItem value="hub">Hub / Armazém externo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Tipo de Zona</Label>
                    <Select value={selecionado.zona_tipo ?? "dinamica"} onValueChange={(v) => guardar.mutate({ id: selecionado.id, campos: { zona_tipo: v } })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fixa">Fixa (zona definida)</SelectItem>
                        <SelectItem value="dinamica">Dinâmica (onde necessário)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {selecionado.zona_tipo === "fixa" ? (
                    <div className="space-y-1.5">
                      <Label>Zona Fixa Atribuída</Label>
                      <Select
                        value={selecionado.zona_fixa_id ?? "nenhuma"}
                        onValueChange={(v) => guardar.mutate({ id: selecionado.id, campos: { zona_fixa_id: v === "nenhuma" ? null : v } })}
                      >
                        <SelectTrigger><SelectValue placeholder="Selecione a zona fixa..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="nenhuma">Nenhuma zona vinculada</SelectItem>
                          {(zonas.data ?? []).map((z) => (
                            <SelectItem key={z.id} value={z.id}>{z.nome} {z.codigo ? `(${z.codigo})` : ""}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ) : null}

                  <InlineEditField label="Zonas autorizadas (descrição livre)" valor={selecionado.zonas_autorizadas ?? ""} onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { zonas_autorizadas: v } })} />
                </div>

                <Separator />

                {/* —— VIATURA —— */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Truck className="size-3.5" /> Viatura
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor={`tem-carrinha-${selecionado.id}`}>Tem carrinha própria/atribuída</Label>
                    <Switch
                      id={`tem-carrinha-${selecionado.id}`}
                      checked={selecionado.tem_carrinha ?? false}
                      onCheckedChange={(v) => guardar.mutate({ id: selecionado.id, campos: { tem_carrinha: v } })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>Carrinha Vinculada / Atribuída</Label>
                    <Select
                      value={selecionado.veiculo_fixo_id ?? "nenhum"}
                      onValueChange={(v) => guardar.mutate({ id: selecionado.id, campos: { veiculo_fixo_id: v === "nenhum" ? null : v } })}
                    >
                      <SelectTrigger><SelectValue placeholder="Selecione a carrinha..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nenhum">Nenhuma viatura atribuída</SelectItem>
                        {(veiculos.data ?? []).map((v) => (
                          <SelectItem key={v.id} value={v.id}>{v.matricula} — {v.marca} {v.modelo}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor={`autoriza-veiculo-${selecionado.id}`}>Pode levar a viatura para casa</Label>
                    <Switch
                      id={`autoriza-veiculo-${selecionado.id}`}
                      checked={selecionado.autorizado_levar_veiculo ?? false}
                      onCheckedChange={(v) => guardar.mutate({ id: selecionado.id, campos: { autorizado_levar_veiculo: v } })}
                    />
                  </div>
                </div>

                <Separator />

                {/* —— REEMBOLSO E PAGAMENTO —— */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <BadgeEuro className="size-3.5" /> Reembolso e Pagamento
                  </p>

                  <div className="space-y-1.5">
                    <Label>Regime de Reembolso</Label>
                    <Select value={selecionado.regime_reembolso ?? "nenhum"} onValueChange={(v) => guardar.mutate({ id: selecionado.id, campos: { regime_reembolso: v } })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nenhum">Sem reembolso</SelectItem>
                        <SelectItem value="km">Por quilómetro</SelectItem>
                        <SelectItem value="fixo_diario">Fixo diário</SelectItem>
                        <SelectItem value="fixo_mensal">Fixo mensal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Periodicidade de Pagamento</Label>
                    <Select value={selecionado.periodicidade_pagamento ?? "mensal"} onValueChange={(v) => guardar.mutate({ id: selecionado.id, campos: { periodicidade_pagamento: v } })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="semanal">Semanal</SelectItem>
                        <SelectItem value="quinzenal">Quinzenal</SelectItem>
                        <SelectItem value="mensal">Mensal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Modo de pagamento por parada</Label>
                    <Select value={selecionado.valor_parada_tipo ?? "global"} onValueChange={(v) => guardar.mutate({ id: selecionado.id, campos: { valor_parada_tipo: v } })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="global">Global (taxa única para qualquer parada)</SelectItem>
                        <SelectItem value="especifico">Específico (entrega e recolha diferenciadas)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {selecionado.valor_parada_tipo === "global" ? (
                    <InlineEditField
                      label="Valor Global por Parada (€)"
                      valor={selecionado.valor_parada?.toString() ?? "0"}
                      onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { valor_parada: Number(v.replace(",", ".")) || 0 } })}
                    />
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <InlineEditField label="Valor Entrega (€)" valor={selecionado.valor_entrega?.toString() ?? ""} onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { valor_entrega: Number(v.replace(",", ".")) || null } })} />
                      <InlineEditField label="Valor Recolha (€)" valor={selecionado.valor_recolha?.toString() ?? ""} onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { valor_recolha: Number(v.replace(",", ".")) || null } })} />
                    </div>
                  )}

                  <InlineEditField label="IBAN" valor={selecionado.iban ?? ""} onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { iban: v } })} />
                </div>

                <Separator />

                {/* —— PERMISSÕES —— */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5" /> Permissões
                  </p>
                  {[
                    { id: "pode_otimizar", label: "Pode otimizar rota na app" },
                    { id: "pode_inserir_em_rota_iniciada", label: "Pode acrescentar paradas em rota iniciada" },
                    { id: "pode_ver_custos", label: "Pode ver os seus custos/recibos" },
                    { id: "pode_reportar_ocorrencia", label: "Pode reportar ocorrências" },
                    { id: "pode_solicitar_reembolso", label: "Pode solicitar reembolso de despesas" },
                  ].map(({ id, label }) => (
                    <div key={id} className="flex items-center justify-between gap-3">
                      <Label htmlFor={`perm-${id}-${selecionado.id}`}>{label}</Label>
                      <Switch
                        id={`perm-${id}-${selecionado.id}`}
                        checked={(selecionado as Record<string, unknown>)[id] as boolean ?? false}
                        onCheckedChange={(v) => guardar.mutate({ id: selecionado.id, campos: { [id]: v } })}
                      />
                    </div>
                  ))}
                </div>

                <Separator />

                {/* —— ESTADO —— */}
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor={`ativo-${selecionado.id}`}>Cadastro ativo</Label>
                  <Switch
                    id={`ativo-${selecionado.id}`}
                    checked={selecionado.ativo}
                    onCheckedChange={(v) => guardar.mutate({ id: selecionado.id, campos: { ativo: v } })}
                  />
                </div>

              </div>
            )}
         </SheetContent>
      </Sheet>

      {isGod ? (
        <p className="mt-4 text-xs text-muted-foreground">
          Sessão com nível GOD: restrições de geofencing e rastreamento podem ser inativadas no ambiente.
        </p>
      ) : null}
    </AdminShell>
  );
}

function FotografiaPerfil({
  id,
  nome,
  foto,
  onGuardar,
}: {
  id: string;
  nome: string;
  foto: string | null;
  onGuardar: (foto: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [aProcessar, setAProcessar] = useState(false);
  const iniciais = nome
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();

  const escolher = async (ficheiro?: File) => {
    if (!ficheiro) return;
    setAProcessar(true);
    try {
      const fotoOtimizada = await otimizarFotografia(ficheiro);
      onGuardar(fotoOtimizada);
    } catch {
      toast.error("Não foi possível preparar a fotografia.");
    } finally {
      setAProcessar(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="flex items-center gap-3 border-b border-border pb-3">
      <Avatar className="h-14 w-14 border border-border">
        <AvatarImage src={foto ?? undefined} alt={`Fotografia de ${nome}`} />
        <AvatarFallback>{iniciais}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">Fotografia de perfil</p>
        <p className="text-xs text-muted-foreground">Usada na identificação do mapa ao vivo.</p>
      </div>
      <input
        ref={input}
        id={`foto-${id}`}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => void escolher(e.target.files?.[0])}
      />
      <Button
        type="button"
        size="icon"
        variant="outline"
        disabled={aProcessar}
        onClick={() => input.current?.click()}
        title="Alterar fotografia"
        aria-label={`Alterar fotografia de ${nome}`}
      >
        {aProcessar ? <Loader2 className="animate-spin" /> : <Camera />}
      </Button>
    </div>
  );
}

function otimizarFotografia(ficheiro: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error("Leitura inválida"));
    leitor.onload = () => {
      const imagem = new Image();
      imagem.onerror = () => reject(new Error("Imagem inválida"));
      imagem.onload = () => {
        const tamanho = 256;
        const canvas = document.createElement("canvas");
        canvas.width = tamanho;
        canvas.height = tamanho;
        const contexto = canvas.getContext("2d");
        if (!contexto) return reject(new Error("Imagem inválida"));
        const lado = Math.min(imagem.width, imagem.height);
        const origemX = (imagem.width - lado) / 2;
        const origemY = (imagem.height - lado) / 2;
        contexto.drawImage(imagem, origemX, origemY, lado, lado, 0, 0, tamanho, tamanho);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      imagem.src = String(leitor.result);
    };
    leitor.readAsDataURL(ficheiro);
  });
}
