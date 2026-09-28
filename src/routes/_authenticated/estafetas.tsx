import { createFileRoute } from "@tanstack/react-router";
import { InlineEditField, StatusBadge, Modal } from "@/shared";
import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2, RefreshCw, Eye } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { ROLE_LABELS, TIME_TIPOS, hora } from "@/lib/domain";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/estafetas")({
  head: () => ({
    meta: [
      { title: "Estafetas — Prime Router" },
      { name: "description", content: "Cadastro de estafetas, base operacional e níveis." },
    ],
  }),
  component: Estafetas,
});

function Estafetas() {
  const qc = useQueryClient();
  const { isGod } = useAuth();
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
        .select(
          "id, nome, telefone, carta_conducao, base, ativo, avatar_url, pode_otimizar, pode_inserir_em_rota_iniciada, iban, periodicidade_pagamento, valor_entrega, valor_recolha",
        )
        .order("nome");
      if (error) throw error;
      return data;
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

  return (
    <AdminShell
      titulo="Estafetas"
      descricao="Cadastro, base operacional, níveis de acesso e ponto do dia."
      acoes={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => void perfis.refetch()}>
            <RefreshCw className="mr-1.5 size-4" /> Atualizar
          </Button>
          <Button size="sm" onClick={() => setAbertoNovo(true)}>
            + Adicionar Estafeta
          </Button>
        </div>
      }
    >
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

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Foto</TableHead>
              <TableHead>Estafeta e Permissões</TableHead>
              <TableHead>Base / Contacto</TableHead>
              <TableHead>Ponto Atual</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Ação</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(perfis.data ?? []).map((p) => {
              const roles = (papeis.data ?? []).filter((r) => r.user_id === p.id);
              const registos = (pontos.data ?? []).filter((t) => t.user_id === p.id);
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
            {(perfis.data ?? []).length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">Nenhum estafeta registado.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Sheet open={!!selecionadoId} onOpenChange={(v) => !v && setSelecionadoId(null)}>
         <SheetContent className="w-full sm:max-w-md overflow-y-auto">
            <SheetHeader className="mb-6">
               <SheetTitle>Ficha do Estafeta</SheetTitle>
               <SheetDescription>Gerencie dados, permissões e faturação deste condutor.</SheetDescription>
            </SheetHeader>
            {selecionado && (
              <div className="space-y-3 pb-8">
                <FotografiaPerfil
                  id={selecionado.id}
                  nome={selecionado.nome || "Estafeta"}
                  foto={selecionado.avatar_url}
                  onGuardar={(foto) => guardar.mutate({ id: selecionado.id, campos: { avatar_url: foto } })}
                />
                <InlineEditField
                  label="Telefone"
                  valor={selecionado.telefone ?? ""}
                  onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { telefone: v } })}
                />
                <InlineEditField
                  label="Carta de condução"
                  valor={selecionado.carta_conducao ?? ""}
                  onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { carta_conducao: v } })}
                />
                <InlineEditField
                  label="Base operacional (Descritivo)"
                  valor={selecionado.base ?? ""}
                  onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { base: v } })}
                />
                <InlineEditField
                  label="Tipo de Base (Pernoite)"
                  valor={selecionado.base_tipo ?? "empresa"}
                  onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { base_tipo: v } })}
                />
                <InlineEditField
                  label="Morada da Residência"
                  valor={selecionado.residencia_endereco ?? ""}
                  onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { residencia_endereco: v } })}
                />
                <InlineEditField
                  label="IBAN"
                  valor={selecionado.iban ?? ""}
                  onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { iban: v } })}
                />
                <InlineEditField
                  label="Periodicidade (Pagamento)"
                  valor={selecionado.periodicidade_pagamento ?? ""}
                  onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { periodicidade_pagamento: v } })}
                />
                <InlineEditField
                  label="Taxa Entrega (€)"
                  valor={selecionado.valor_entrega?.toString() ?? ""}
                  onGuardar={(v) =>
                    guardar.mutate({
                      id: selecionado.id,
                      campos: { valor_entrega: Number(v.replace(",", ".")) || null },
                    })
                  }
                />
                <InlineEditField
                  label="Taxa Recolha (€)"
                  valor={selecionado.valor_recolha?.toString() ?? ""}
                  onGuardar={(v) =>
                    guardar.mutate({
                      id: selecionado.id,
                      campos: { valor_recolha: Number(v.replace(",", ".")) || null },
                    })
                  }
                />
                <InlineEditField
                  label="Tipo de Reembolso (km, fixo_diario, nenhum)"
                  valor={selecionado.regime_reembolso ?? "nenhum"}
                  onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { regime_reembolso: v } })}
                />
                <InlineEditField
                  label="Modo Pagamento por Parada (global, especifico)"
                  valor={selecionado.valor_parada_tipo ?? "global"}
                  onGuardar={(v) => guardar.mutate({ id: selecionado.id, campos: { valor_parada_tipo: v } })}
                />
                <InlineEditField
                  label="Valor por Parada (€) - Opcional"
                  valor={selecionado.valor_parada?.toString() ?? ""}
                  onGuardar={(v) =>
                    guardar.mutate({
                      id: selecionado.id,
                      campos: { valor_parada: Number(v.replace(",", ".")) || 0 },
                    })
                  }
                />
                <div className="flex items-center justify-between gap-3 mt-4 pt-4 border-t">
                  <Label htmlFor={`autoriza-veiculo-${selecionado.id}`}>Pode pernoitar com o veículo em casa?</Label>
                  <Switch
                    id={`autoriza-veiculo-${selecionado.id}`}
                    checked={selecionado.autorizado_levar_veiculo ?? false}
                    onCheckedChange={(v) => guardar.mutate({ id: selecionado.id, campos: { autorizado_levar_veiculo: v } })}
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor={`pode-otim-${selecionado.id}`}>Pode otimizar rota na app</Label>
                  <Switch
                    id={`pode-otim-${selecionado.id}`}
                    checked={selecionado.pode_otimizar ?? false}
                    onCheckedChange={(v) => guardar.mutate({ id: selecionado.id, campos: { pode_otimizar: v } })}
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor={`pode-inserir-${selecionado.id}`}>Aceita coletas em rota iniciada</Label>
                  <Switch
                    id={`pode-inserir-${selecionado.id}`}
                    checked={selecionado.pode_inserir_em_rota_iniciada ?? false}
                    onCheckedChange={(v) => guardar.mutate({ id: selecionado.id, campos: { pode_inserir_em_rota_iniciada: v } })}
                  />
                </div>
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
