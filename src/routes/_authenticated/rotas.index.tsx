import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { CampoData, Modal, StatusBadge, SegmentedTabs } from "@/shared";
import { ScanBarcode } from "lucide-react";
import { LeitorCodigo } from "@/components/estafeta/LeitorCodigo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROUTE_ESTADOS, dataCurta, euro } from "@/lib/domain";
import { geocodificar } from "@/lib/geocode";

export const Route = createFileRoute("/_authenticated/rotas/")({
  head: () => ({
    meta: [
      { title: "Rotas — Prime Router" },
      {
        name: "description",
        content: "Criação, otimização e acompanhamento das rotas diárias de entrega e recolha.",
      },
      { property: "og:title", content: "Rotas — Prime Router" },
      { property: "og:description", content: "Criação e acompanhamento das rotas diárias." },
    ],
  }),
  component: Rotas,
});

function Rotas() {
  const qc = useQueryClient();
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [valor, setValor] = useState("0.85");
  const [zonaId, setZonaId] = useState("nenhum");
  const [estafeta, setEstafeta] = useState("nenhum");
  const [veiculo, setVeiculo] = useState("nenhum");
  const [moradas, setMoradas] = useState("");
  const [modoInput, setModoInput] = useState("texto");
  const [leitorAberto, setLeitorAberto] = useState(false);

  const rotas = useQuery({
    queryKey: ["rotas-todas"],
    queryFn: async () => {
      const { data: d, error } = await supabase
        .from("delivery_routes")
        .select("id, nome, data, estado, valor_por_parada, estafeta_id, vehicle_id")
        .order("data", { ascending: false });
      if (error) throw error;
      return d;
    },
  });

  const contagens = useQuery({
    queryKey: ["contagem-paradas"],
    queryFn: async () => {
      const { data: d, error } = await supabase.from("stops").select("route_id, estado");
      if (error) throw error;
      return d;
    },
  });

  const perfis = useQuery({
    queryKey: ["perfis"],
    queryFn: async () => {
      const { data: d, error } = await supabase
        .from("profiles")
        .select("id, nome, valor_entrega")
        .order("nome");
      if (error) throw error;
      return d;
    },
  });

  const veiculos = useQuery({
    queryKey: ["veiculos"],
    queryFn: async () => {
      const { data: d, error } = await supabase.from("vehicles").select("id, matricula, estado");
      if (error) throw error;
      return d;
    },
  });

  const zonas = useQuery({
    queryKey: ["zonas-todas"],
    queryFn: async () => {
      const { data, error } = await supabase.from("zones").select("id, nome, estafeta_id, vehicle_id").order("nome");
      if (error) throw error;
      return data;
    },
  });

  const criar = useMutation({
    mutationFn: async () => {
      let finalValor = Number(valor) || 0;
      if (estafeta !== "nenhum") {
        const p = perfis.data?.find((x) => x.id === estafeta);
        if (p && p.valor_entrega != null) {
          finalValor = Number(p.valor_entrega);
        }
      }

      const { data: rota, error } = await supabase
        .from("delivery_routes")
        .insert({
          nome,
          data,
          valor_por_parada: finalValor,
          estafeta_id: estafeta === "nenhum" ? null : estafeta,
          vehicle_id: veiculo === "nenhum" ? null : veiculo,
        })
        .select("id")
        .single();
      if (error) throw error;

      const linhas = moradas
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

      let ordem = 1;
      for (const linha of linhas) {
        const [cliente = "", morada = "", codigo_postal = ""] = linha
          .split("|")
          .map((p) => p.trim());
        const coords = morada ? await geocodificar(`${morada} ${codigo_postal} Portugal`) : null;
        const { error: err2 } = await supabase.from("stops").insert({
          route_id: rota.id,
          ordem: ordem++,
          cliente: cliente || "Destinatário",
          morada: morada || cliente,
          codigo_postal: codigo_postal || null,
          lat: coords?.lat ?? null,
          lng: coords?.lng ?? null,
        });
        if (err2) throw err2;
      }
      return rota.id;
    },
    onSuccess: () => {
      toast.success("Rota criada.");
      setAberto(false);
      setNome("");
      setMoradas("");
      void qc.invalidateQueries({ queryKey: ["rotas-todas"] });
      void qc.invalidateQueries({ queryKey: ["contagem-paradas"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AdminShell
      titulo="Rotas"
      descricao="Criação da rota do dia, atribuição de estafeta e carrinha, e acompanhamento."
      acoes={
        <>
          <Button onClick={() => setAberto(true)}>Nova rota</Button>
          <Modal
            aberto={aberto}
            onAbertoChange={setAberto}
            variante="painel"
            largura="lg"
            titulo="Criar rota"
            descricao="As moradas são localizadas automaticamente no mapa a partir do código postal."
            rodape={
              <>
                <Button
                  variant="outline"
                  onClick={() => setAberto(false)}
                  disabled={criar.isPending}
                >
                  Cancelar
                </Button>
                <Button disabled={!nome || criar.isPending} onClick={() => criar.mutate()}>
                  {criar.isPending ? "A criar e localizar moradas…" : "Criar rota"}
                </Button>
              </>
            }
          >
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="nome">Nome da rota</Label>
                  <Input
                    id="nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Lisboa Centro - Manhã"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Zona Geográfica</Label>
                  <Select 
                    value={zonaId} 
                    onValueChange={(z) => {
                       setZonaId(z);
                       if (z !== "nenhum") {
                          const zona = zonas.data?.find((x: any) => x.id === z);
                          if (zona) {
                            if (zona.estafeta_id) setEstafeta(zona.estafeta_id);
                            if (zona.vehicle_id) setVeiculo(zona.vehicle_id);
                          }
                       }
                    }}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nenhum">Nenhuma (Manual)</SelectItem>
                      {(zonas.data ?? []).map((z: any) => <SelectItem key={z.id} value={z.id}>{z.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="data">Data</Label>
                  <CampoData id="data" valor={data} onChange={setData} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="valor">Valor por parada (€)</Label>
                  <Input
                    id="valor"
                    type="number"
                    step="0.05"
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Estafeta</Label>
                  <Select value={estafeta} onValueChange={setEstafeta}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nenhum">Sem atribuição</SelectItem>
                      {(perfis.data ?? []).map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.nome || "Sem nome"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Carrinha</Label>
                  <Select value={veiculo} onValueChange={setVeiculo}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nenhum">Sem atribuição</SelectItem>
                      {(veiculos.data ?? []).map((v) => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.matricula}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-4 pt-2">
                <SegmentedTabs 
                  valor={modoInput} 
                  onChange={setModoInput} 
                  opcoes={[
                    { valor: "texto", label: "Texto / Lote" },
                    { valor: "csv", label: "Importar CSV" },
                    { valor: "form", label: "Scan Etiqueta" },
                  ]} 
                />

                {modoInput === "texto" && (
                  <div className="space-y-1.5 animate-in fade-in zoom-in-95 duration-200">
                    <Label htmlFor="moradas">Paradas (uma por linha)</Label>
                    <Textarea
                      id="moradas"
                      rows={6}
                      value={moradas}
                      onChange={(e) => setMoradas(e.target.value)}
                      placeholder={"Ana Marques | Rua Augusta 24, Lisboa | 1100-048"}
                    />
                    <p className="text-xs text-muted-foreground">
                      Formato: nome do cliente | morada | código postal
                    </p>
                  </div>
                )}

                {modoInput === "csv" && (
                  <div className="space-y-1.5 animate-in fade-in zoom-in-95 duration-200">
                    <Label htmlFor="arquivoCsv">Ficheiro CSV</Label>
                    <Input
                      id="arquivoCsv"
                      type="file"
                      accept=".csv"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            const text = ev.target?.result as string;
                            if (text) {
                              const linhas = text.split('\n').slice(1).map(l => {
                                const parts = l.split(',');
                                if(parts.length >= 3) return `${parts[0]} | ${parts[1]} | ${parts[2]}`;
                                return "";
                              }).filter(Boolean);
                              setMoradas(m => m ? m + '\n' + linhas.join('\n') : linhas.join('\n'));
                              setModoInput("texto");
                              toast.success(`${linhas.length} registos extraídos do CSV.`);
                            }
                          };
                          reader.readAsText(file);
                        }
                      }}
                    />
                  </div>
                )}

                {modoInput === "form" && (
                  <div className="space-y-2 rounded-lg border border-border p-4 bg-muted/30 animate-in fade-in zoom-in-95 duration-200">
                    <p className="text-sm font-medium">Adição rápida com Leitor CTT</p>
                    <p className="text-xs text-muted-foreground pb-2">
                      Use a câmara para digitalizar uma etiqueta e o destinatário é acrescentado à lista.
                    </p>
                    <Button variant="outline" className="w-full bg-background" onClick={() => setLeitorAberto(true)}>
                      <ScanBarcode className="mr-2 size-4" /> Ler Código de Barras
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Modal>
          
          <LeitorCodigo 
            aberto={leitorAberto} 
            onAbertoChange={setLeitorAberto} 
            onLido={(c) => {
              setMoradas(m => m ? m + `\nDestinatário Desconhecido | Etiqueta CTT: ${c} | Sem CEP` : `Destinatário Desconhecido | Etiqueta CTT: ${c} | Sem CEP`);
              setLeitorAberto(false);
              toast.success("Etiqueta lida e inserida.");
            }} 
          />
        </>
      }
    >
      <Card>
        <CardContent className="divide-y divide-border p-0">
          {(rotas.data ?? []).length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">Ainda não há rotas registadas.</p>
          ) : (
            (rotas.data ?? []).map((r) => {
              const paradas = (contagens.data ?? []).filter((s) => s.route_id === r.id);
              const feitas = paradas.filter((s) => s.estado === "concluida").length;
              const e = ROUTE_ESTADOS[r.estado as keyof typeof ROUTE_ESTADOS];
              return (
                <Link
                  key={r.id}
                  to="/rotas/$id"
                  params={{ id: r.id }}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-accent"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{r.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      {dataCurta(r.data)} · {euro(Number(r.valor_por_parada))} por parada
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="numeric-data">
                      {feitas}/{paradas.length}
                    </span>
                    <StatusBadge label={e?.label ?? r.estado} tone={e?.tone ?? "muted"} />
                  </div>
                </Link>
              );
            })
          )}
        </CardContent>
      </Card>
    </AdminShell>
  );
}
