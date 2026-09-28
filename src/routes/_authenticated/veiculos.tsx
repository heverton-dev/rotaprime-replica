import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { Modal, StatusBadge, InlineEditField } from "@/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VEHICLE_ESTADOS } from "@/lib/domain";
import { useAuth } from "@/lib/auth";
import { Eye } from "lucide-react";

export const Route = createFileRoute("/_authenticated/veiculos")({
  head: () => ({
    meta: [
      { title: "Carrinhas e manutenção — Prime Router" },
      { name: "description", content: "Frota, quilómetros e pedidos de manutenção." },
    ],
  }),
  component: Veiculos,
});

function Veiculos() {
  const qc = useQueryClient();
  const { user } = useAuth();
  
  const [matricula, setMatricula] = useState("");
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [ano, setAno] = useState("");
  const [chassi, setChassi] = useState("");
  const [km, setKm] = useState("0");
  const [aberto, setAberto] = useState(false);
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);

  const veiculos = useQuery({
    queryKey: ["veiculos-lista"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vehicles")
        .select("*")
        .order("matricula");
      if (error) throw error;
      return data;
    },
  });

  const estafetas = useQuery({
    queryKey: ["estafetas-frota"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, nome")
        .eq("ativo", true)
        .order("nome");
      if (error) throw error;
      return data;
    },
  });

  const manutencoes = useQuery({
    queryKey: ["manutencoes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("maintenance_requests")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const criar = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("vehicles").insert({
        matricula: matricula.toUpperCase(),
        marca,
        modelo,
        ano: ano ? Number(ano) : null,
        chassi,
        km: Number(km) || 0,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Veículo registado.");
      setAberto(false);
      setMatricula("");
      setMarca("");
      setModelo("");
      setAno("");
      setChassi("");
      setKm("0");
      void qc.invalidateQueries({ queryKey: ["veiculos-lista"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const atualizar = useMutation({
    mutationFn: async (v: { id: string; campos: Record<string, unknown> }) => {
      const { error } = await supabase
        .from("vehicles")
        .update(v.campos as never)
        .eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["veiculos-lista"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const pedirManutencao = useMutation({
    mutationFn: async (v: { vehicle_id: string; descricao: string }) => {
      const { error } = await supabase.from("maintenance_requests").insert({
        vehicle_id: v.vehicle_id,
        descricao: v.descricao,
        criado_por: user?.id ?? null,
      });
      if (error) throw error;
      await supabase.from("vehicles").update({ estado: "manutencao" }).eq("id", v.vehicle_id);
    },
    onSuccess: () => {
      toast.success("Manutenção acionada.");
      void qc.invalidateQueries({ queryKey: ["manutencoes"] });
      void qc.invalidateQueries({ queryKey: ["veiculos-lista"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const selecionado = veiculos.data?.find(v => v.id === selecionadoId);
  const pedidosSelecionado = (manutencoes.data ?? []).filter(m => m.vehicle_id === selecionado?.id);

  return (
    <AdminShell
      titulo="Carrinhas"
      descricao="Frota, atribuição de veículos e acionamento de manutenção."
      acoes={
        <>
          <Button onClick={() => setAberto(true)}>Nova carrinha</Button>
          <Modal
            aberto={aberto}
            onAbertoChange={setAberto}
            variante="painel"
            titulo="Registar carrinha"
            rodape={
              <>
                <Button variant="outline" onClick={() => setAberto(false)} disabled={criar.isPending}>
                  Cancelar
                </Button>
                <Button onClick={() => criar.mutate()} disabled={!matricula || criar.isPending}>
                  Guardar
                </Button>
              </>
            }
          >
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="matricula">Matrícula</Label>
                  <Input id="matricula" placeholder="AA-00-00" value={matricula} onChange={(e) => setMatricula(e.target.value.toUpperCase())} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="km">Quilómetros atuais</Label>
                  <Input id="km" type="number" value={km} onChange={(e) => setKm(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="marca">Marca</Label>
                  <Input id="marca" placeholder="Ex: Peugeot" value={marca} onChange={(e) => setMarca(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="modelo">Modelo</Label>
                  <Input id="modelo" placeholder="Ex: Partner" value={modelo} onChange={(e) => setModelo(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="ano">Ano</Label>
                  <Input id="ano" type="number" placeholder="2020" value={ano} onChange={(e) => setAno(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="chassi">Número de Chassi (VIN)</Label>
                  <Input id="chassi" placeholder="Opcional" value={chassi} onChange={(e) => setChassi(e.target.value)} />
                </div>
              </div>
            </div>
          </Modal>
        </>
      }
    >
      <div className="rounded-md border bg-card">
        <Table>
           <TableHeader>
             <TableRow>
               <TableHead>Matrícula / Modelo</TableHead>
               <TableHead>Estado Operacional</TableHead>
               <TableHead>Condutor Atribuído</TableHead>
               <TableHead>Quilómetros</TableHead>
               <TableHead className="text-right">Ação</TableHead>
             </TableRow>
           </TableHeader>
           <TableBody>
             {(veiculos.data ?? []).map((v) => {
                const e = VEHICLE_ESTADOS[v.estado as keyof typeof VEHICLE_ESTADOS];
                const est = (estafetas.data ?? []).find(p => p.id === v.estafeta_id);
                return (
                  <TableRow key={v.id} className="cursor-pointer hover:bg-accent/50" onClick={() => setSelecionadoId(v.id)}>
                    <TableCell>
                       <p className="font-semibold text-base">{v.matricula}</p>
                       <p className="text-xs text-muted-foreground">{v.modelo || "Sem modelo"}</p>
                    </TableCell>
                    <TableCell>
                       <StatusBadge label={e?.label ?? v.estado} tone={e?.tone ?? "muted"} />
                    </TableCell>
                    <TableCell>
                       <p className="text-sm">{est?.nome ?? "Livre / Sem Atribuição"}</p>
                    </TableCell>
                    <TableCell>
                       <p className="text-sm numeric-data">{v.km.toLocaleString("pt-PT")} km</p>
                    </TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="icon" onClick={(ev) => { ev.stopPropagation(); setSelecionadoId(v.id); }}>
                         <Eye className="size-4 text-muted-foreground" />
                       </Button>
                    </TableCell>
                  </TableRow>
                );
             })}
             {(veiculos.data ?? []).length === 0 && (
                <TableRow>
                   <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">Nenhuma carrinha registada.</TableCell>
                </TableRow>
             )}
           </TableBody>
        </Table>
      </div>

      <Sheet open={!!selecionadoId} onOpenChange={(v) => !v && setSelecionadoId(null)}>
         <SheetContent className="w-full sm:max-w-md overflow-y-auto">
            <SheetHeader className="mb-6">
               <SheetTitle>Ficha da Viatura {selecionado?.matricula}</SheetTitle>
               <SheetDescription>Gestão de atribuição, estado e ocorrências da carrinha.</SheetDescription>
            </SheetHeader>
            {selecionado && (
              <div className="space-y-6 pb-8">
                <div className="space-y-1.5">
                  <Label>Condutor atribuído</Label>
                  <Select
                    value={selecionado.estafeta_id ?? "nenhum"}
                    onValueChange={(val) =>
                      atualizar.mutate({
                        id: selecionado.id,
                        campos: { estafeta_id: val === "nenhum" ? null : val },
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nenhum">Sem atribuição</SelectItem>
                      {(estafetas.data ?? []).map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.nome || "Sem nome"}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Estado Operacional</Label>
                  <Select
                    value={selecionado.estado}
                    onValueChange={(val) => atualizar.mutate({ id: selecionado.id, campos: { estado: val } })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(VEHICLE_ESTADOS).map(([k, val]) => (
                        <SelectItem key={k} value={k}>{val.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="pt-2">
                  <InlineEditField
                    label="Marca"
                    valor={selecionado.marca ?? ""}
                    onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { marca: v } })}
                  />
                  <InlineEditField
                    label="Modelo"
                    valor={selecionado.modelo ?? ""}
                    onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { modelo: v } })}
                  />
                  <InlineEditField
                    label="Ano"
                    valor={selecionado.ano?.toString() ?? ""}
                    onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { ano: v ? parseInt(v, 10) : null } })}
                  />
                  <InlineEditField
                    label="Chassi (VIN)"
                    valor={selecionado.chassi ?? ""}
                    onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { chassi: v } })}
                  />
                  <InlineEditField
                    label="Apólice de Seguro"
                    valor={selecionado.seguro_apolice ?? ""}
                    onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { seguro_apolice: v } })}
                  />
                  <InlineEditField
                    label="Vencimento Seguro (YYYY-MM-DD)"
                    valor={selecionado.seguro_vencimento ?? ""}
                    onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { seguro_vencimento: v || null } })}
                  />
                </div>
                <div className="flex justify-between border-t border-border pt-4">
                  <span className="text-sm font-medium">Quilometragem</span>
                  <span className="text-sm numeric-data">{selecionado.km.toLocaleString("pt-PT")} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Próxima Manutenção</span>
                  <span className="text-sm numeric-data">{selecionado.proxima_manutencao ?? "Não definida"}</span>
                </div>

                <ManutencaoForm
                  onSubmit={(descricao) => pedirManutencao.mutate({ vehicle_id: selecionado.id, descricao })}
                />

                {pedidosSelecionado.length > 0 ? (
                  <div className="space-y-2 border-t border-border pt-4">
                    <Label>Histórico de Pedidos de Oficina</Label>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      {pedidosSelecionado.slice(0, 5).map((m) => (
                        <li key={m.id} className="flex justify-between gap-2 bg-muted/50 p-2 rounded">
                          <span className="truncate">{m.descricao}</span>
                          <span className="shrink-0 font-semibold">{m.estado}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            )}
         </SheetContent>
      </Sheet>
    </AdminShell>
  );
}

function ManutencaoForm({ onSubmit }: { onSubmit: (descricao: string) => void }) {
  const [texto, setTexto] = useState("");
  return (
    <div className="space-y-3 border-t border-border pt-4">
      <Label>Acionar Assistência / Manutenção</Label>
      <Textarea
        rows={2}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Descreva a avaria, furo ou revisão..."
      />
      <Button
        variant="secondary"
        size="sm"
        className="w-full"
        disabled={!texto.trim()}
        onClick={() => {
          onSubmit(texto.trim());
          setTexto("");
        }}
      >
        Pedir Manutenção
      </Button>
    </div>
  );
}
