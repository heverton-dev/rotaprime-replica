import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Camera, Navigation, PhoneCall, PenTool, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { StatusBadge, FotoInput, SuccessCheck } from "@/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GEOFENCE_RAIO_M, STOP_ESTADOS, distanciaM, hora } from "@/lib/domain";
import { useAuth } from "@/lib/auth";
import { useGeolocalizacao } from "@/lib/useGeolocalizacao";
import { guardarParada, guardarEventoAuditoria } from "@/lib/offline";
import { SignaturePad } from "@/components/SignaturePad";
import { SignatureFullScreenModal } from "@/components/SignatureFullScreenModal";
import { FleetMap } from "@/components/FleetMap";
import { gerarDeviceFingerprint, verificarDesvioRelogio } from "@/lib/seguranca";
import { Badge } from "@/components/ui/badge";
import { abrirNavegacao, isIosDevice } from "@/lib/geo/navegacaoAssistida";
import { aplicarCarimboCriptografico } from "@/lib/imagem/carimboCripto";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/parada/$id")({
  head: () => ({
    meta: [
      { title: "Parada" },
      {
        name: "description",
        content:
          "Execução da parada: checklist, prova de entrega assinada, fotografia e motivo de insucesso.",
      },
      { property: "og:title", content: "Parada" },
      {
        property: "og:description",
        content: "Checklist, prova de entrega assinada, fotografia e insucessos.",
      },
    ],
  }),
  component: Parada,
});

const CHECKLIST = [
  "Objetos conferidos com a guia",
  "Embalagem íntegra",
  "Destinatário identificado",
] as const;

function Parada() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { user, isGod } = useAuth();
  const { posicao, telemetria, erro } = useGeolocalizacao();
  const isIos = useMemo(() => isIosDevice(), []);

  const [itens, setItens] = useState<Record<string, boolean>>({});
  const [assinatura, setAssinatura] = useState("");
  const [motivo, setMotivo] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [assinaturaImg, setAssinaturaImg] = useState<string | null>(null);
  const [modalAssinaturaAberto, setModalAssinaturaAberto] = useState(false);
  const [aGuardar, setAGuardar] = useState(false);

  const parada = useQuery({
    queryKey: ["parada", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("stops").select("*").eq("id", id).single();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    const c = parada.data?.checklist;
    if (c && typeof c === "object") setItens(c as Record<string, boolean>);
    if (parada.data?.assinatura_nome) setAssinatura(parada.data.assinatura_nome);
    if (parada.data?.assinatura_img) setAssinaturaImg(parada.data.assinatura_img);
  }, [parada.data]);

  const p = parada.data;
  const temCoords = p?.lat != null && p?.lng != null;
  const distancia =
    posicao && temCoords
      ? distanciaM(posicao, { lat: p!.lat as number, lng: p!.lng as number })
      : null;
  const dentroDoRaio = distancia != null && distancia <= GEOFENCE_RAIO_M;
  const raioValido = isGod || dentroDoRaio || !temCoords;

  // Critérios essenciais: checklist é obrigatório em todas as entregas e recolhas
  const checklistOk = CHECKLIST.every((c) => itens[c]);

  // Critérios dinâmicos: ativados pela empresa para entregas/recolhas específicas ou rota
  const notasStr = typeof p?.notas === "string" ? p.notas : "";
  const exigeRecebedor = Boolean(
    (p as any)?.requer_recebedor ||
    (p as any)?.exige_recebedor ||
    notasStr.includes("EXIGE_RECEBEDOR") ||
    notasStr.includes("RECEBEDOR_OBRIGATORIO")
  );
  const exigeAssinatura = Boolean(
    (p as any)?.requer_assinatura ||
    (p as any)?.exige_assinatura ||
    notasStr.includes("EXIGE_ASSINATURA") ||
    notasStr.includes("ASSINATURA_OBRIGATORIA")
  );
  const exigeFoto = Boolean(
    (p as any)?.requer_foto ||
    (p as any)?.exige_foto ||
    notasStr.includes("EXIGE_FOTO") ||
    notasStr.includes("FOTO_OBRIGATORIA")
  );

  const recebedorOk = !exigeRecebedor || Boolean(assinatura.trim());
  const assinaturaOk = !exigeAssinatura || Boolean(assinaturaImg);
  const fotoOk = !exigeFoto || Boolean(foto);

  // A parada só pode ser concluída quando todos os requisitos estiverem preenchidos
  const todosRequisitosAtendidos = checklistOk && recebedorOk && assinaturaOk && fotoOk;
  const podeConcluir = raioValido && todosRequisitosAtendidos;

  async function iniciar() {
    setAGuardar(true);
    const agora = new Date().toISOString();
    const r = await guardarParada(id, {
      estado: "em_curso",
      iniciada_em: agora,
    });

    if (user) {
      void guardarEventoAuditoria({
        user_id: user.id,
        tipo_evento: "parada_chegada",
        route_id: p?.route_id ?? null,
        stop_id: id,
        timestamp_dispositivo: agora,
        lat: telemetria?.lat ?? posicao?.lat ?? null,
        lng: telemetria?.lng ?? posicao?.lng ?? null,
        precisao_m: telemetria?.precisao ?? posicao?.precisao ?? null,
        velocidade_kmh: telemetria?.velocidadeKmh ?? null,
        is_mock_location: telemetria?.isMocked ?? false,
        distancia_parada_m: distancia,
        flag_anomalia: {
          ...(telemetria?.anomalias ?? {}),
          tempo_divergente: verificarDesvioRelogio(agora),
        },
        is_god_bypass: isGod && (telemetria?.isGodBypass || !dentroDoRaio),
        dispositivo_hash: gerarDeviceFingerprint(),
      });
    }

    setAGuardar(false);
    toast[r.sincronizado ? "success" : "info"](
      r.sincronizado ? "Parada iniciada." : "Início guardado no dispositivo.",
    );
    void qc.invalidateQueries({ queryKey: ["parada", id] });
  }

  async function concluir() {
    if (!raioValido) {
      toast.error(`Aproxime-se do local: está a ${distancia} m (tolerância ${GEOFENCE_RAIO_M} m).`);
      return;
    }
    if (!checklistOk) {
      toast.error("Complete o checklist antes de concluir.");
      return;
    }
    if (exigeRecebedor && !assinatura.trim()) {
      toast.error("Indique quem recebeu para a prova de entrega.");
      return;
    }
    if (exigeAssinatura && !assinaturaImg) {
      toast.error("Recolha a assinatura do destinatário.");
      return;
    }
    if (exigeFoto && !foto) {
      toast.error("Anexe a fotografia do comprovativo.");
      return;
    }

    setAGuardar(true);
    const agora = new Date().toISOString();
    const isBypass = isGod && (!dentroDoRaio && temCoords);

    const r = await guardarParada(id, {
      estado: "concluida",
      concluida_em: agora,
      checklist: itens,
      assinatura_nome: assinatura.trim() || null,
      assinatura_img: assinaturaImg || null,
      foto_url: foto || null,
      prova_em: agora,
      prova_lat: posicao?.lat ?? null,
      prova_lng: posicao?.lng ?? null,
      motivo_insucesso: null,
    });

    if (user) {
      void guardarEventoAuditoria({
        user_id: user.id,
        tipo_evento: "parada_concluida",
        route_id: p?.route_id ?? null,
        stop_id: id,
        timestamp_dispositivo: agora,
        lat: telemetria?.lat ?? posicao?.lat ?? null,
        lng: telemetria?.lng ?? posicao?.lng ?? null,
        precisao_m: telemetria?.precisao ?? posicao?.precisao ?? null,
        velocidade_kmh: telemetria?.velocidadeKmh ?? null,
        is_mock_location: telemetria?.isMocked ?? false,
        distancia_parada_m: distancia,
        flag_anomalia: {
          ...(telemetria?.anomalias ?? {}),
          tempo_divergente: verificarDesvioRelogio(agora),
        },
        is_god_bypass: isBypass || (isGod && !!telemetria?.isGodBypass),
        dispositivo_hash: gerarDeviceFingerprint(),
      });
    }

    setAGuardar(false);
    toast[r.sincronizado ? "success" : "info"](
      r.sincronizado ? "Parada concluída." : "Conclusão guardada no dispositivo.",
    );
    void qc.invalidateQueries();
    void navigate({ to: "/app" });
  }

  async function insucesso(reversa: boolean) {
    if (!motivo.trim()) {
      toast.error("Descreva o motivo do insucesso.");
      return;
    }
    setAGuardar(true);
    const agora = new Date().toISOString();
    const r = await guardarParada(id, {
      estado: reversa ? "reversa" : "insucesso",
      concluida_em: agora,
      motivo_insucesso: motivo.trim(),
      checklist: itens,
      foto_url: foto,
    });

    if (user) {
      void guardarEventoAuditoria({
        user_id: user.id,
        tipo_evento: "parada_insucesso",
        route_id: p?.route_id ?? null,
        stop_id: id,
        timestamp_dispositivo: agora,
        lat: telemetria?.lat ?? posicao?.lat ?? null,
        lng: telemetria?.lng ?? posicao?.lng ?? null,
        precisao_m: telemetria?.precisao ?? posicao?.precisao ?? null,
        velocidade_kmh: telemetria?.velocidadeKmh ?? null,
        is_mock_location: telemetria?.isMocked ?? false,
        distancia_parada_m: distancia,
        flag_anomalia: {
          ...(telemetria?.anomalias ?? {}),
          tempo_divergente: verificarDesvioRelogio(agora),
        },
        is_god_bypass: isGod && (telemetria?.isGodBypass || !dentroDoRaio),
        dispositivo_hash: gerarDeviceFingerprint(),
        metadados: { motivo: motivo.trim(), reversa },
      });
    }

    setAGuardar(false);
    toast[r.sincronizado ? "success" : "info"](
      r.sincronizado ? "Ocorrência registada." : "Ocorrência guardada no dispositivo.",
    );
    void qc.invalidateQueries();
    void navigate({ to: "/app" });
  }

  async function lerFoto(file: File) {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = () => {
      img.onload = async () => {
        const escala = Math.min(1, 800 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL("image/jpeg", 0.7);
        try {
          const comCarimbo = await aplicarCarimboCriptografico(base64, {
            lat: posicao?.lat,
            lng: posicao?.lng,
            precisaoM: posicao?.precisao,
            autorId: user?.id,
            paradaId: id,
          });
          setFoto(comCarimbo.dataUrl);
          toast.success("Fotografia anexada com carimbo criptográfico.");
        } catch {
          setFoto(base64);
          toast.success("Fotografia anexada.");
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  const estado = p ? STOP_ESTADOS[p.estado as keyof typeof STOP_ESTADOS] : undefined;
  const destino = temCoords ? `${p!.lat},${p!.lng}` : encodeURIComponent(p?.morada ?? "");

  return (
    <MobileShell
      titulo={p ? `#${p.ordem} ${p.cliente}` : "Parada"}
      acoes={
        p ? (
          <div className="flex items-center gap-1.5">
            <Button
              variant={assinaturaImg ? "default" : "outline"}
              size="icon"
              className={cn(
                "size-9 touch-target relative transition-all",
                assinaturaImg
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 shadow-xs"
                  : "text-foreground"
              )}
              onClick={() => setModalAssinaturaAberto(true)}
              title={assinaturaImg ? "Assinatura recolhida (clique para rever ou refazer em tela cheia)" : "Recolher assinatura do cliente em tela cheia"}
              aria-label="Recolher Assinatura em tela cheia"
            >
              <PenTool className="size-4" />
              {assinaturaImg ? (
                <span className="absolute -top-1 -right-1 flex size-3.5 items-center justify-center rounded-full bg-emerald-500 text-[8px] text-white font-bold ring-2 ring-background">
                  ✓
                </span>
              ) : null}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-9 touch-target"
              onClick={() =>
                abrirNavegacao(
                  {
                    lat: p.lat,
                    lng: p.lng,
                    morada: p.morada,
                    cliente: p.cliente,
                  },
                  isIos ? "apple" : "waze",
                )
              }
              title={isIos ? "Navegar com Apple Maps" : "Navegar com Waze"}
              aria-label={isIos ? "Navegar com Apple Maps" : "Navegar com Waze"}
            >
              <Navigation className={cn("size-4", isIos ? "text-sky-500" : "text-primary")} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-9 touch-target"
              asChild
              title="Ligar para destinatário"
              aria-label="Ligar para destinatário"
            >
              <a href={`tel:${(p as any)?.telefone || "+351910000000"}`}>
                <PhoneCall className="size-4 text-primary" />
              </a>
            </Button>
          </div>
        ) : null
      }
    >
      <Button variant="ghost" size="sm" asChild className="mb-3 -ml-2">
        <Link to="/app">
          <ArrowLeft className="size-4" /> Rota do dia
        </Link>
      </Button>

      <Card>
        <CardHeader className="flex-row items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-base">{p?.morada}</CardTitle>
            <p className="text-xs text-muted-foreground">
              {p?.codigo_postal} · {p?.tipo === "recolha" ? "Recolha" : "Entrega"} · {p?.objetos}{" "}
              objeto(s)
            </p>
          </div>
          {estado ? <StatusBadge label={estado.label} tone={estado.tone} /> : null}
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">
            {distancia != null
              ? `${distancia} m do local · tolerância ${GEOFENCE_RAIO_M} m`
              : (erro ?? "A obter localização…")}
          </p>
          <div className={cn("grid gap-2", isIos ? "grid-cols-3" : "grid-cols-2")}>
            <Button
              variant="outline"
              className="touch-target px-2"
              title="Navegar com Waze"
              onClick={() =>
                abrirNavegacao(
                  {
                    lat: p?.lat,
                    lng: p?.lng,
                    morada: p?.morada,
                    cliente: p?.cliente,
                  },
                  "waze",
                )
              }
            >
              <Navigation className="mr-1.5 size-4 text-primary" /> Waze
            </Button>
            <Button
              variant="outline"
              className="touch-target px-2"
              title="Navegar com Google Maps"
              onClick={() =>
                abrirNavegacao(
                  {
                    lat: p?.lat,
                    lng: p?.lng,
                    morada: p?.morada,
                    cliente: p?.cliente,
                  },
                  "google_maps",
                )
              }
            >
              <Navigation className="mr-1.5 size-4 text-success" /> Maps
            </Button>
            {isIos ? (
              <Button
                variant="outline"
                className="touch-target px-2"
                title="Navegar com Apple Maps no iPhone"
                onClick={() =>
                  abrirNavegacao(
                    {
                      lat: p?.lat,
                      lng: p?.lng,
                      morada: p?.morada,
                      cliente: p?.cliente,
                    },
                    "apple",
                  )
                }
              >
                <Navigation className="mr-1.5 size-4 text-sky-500" /> Apple
              </Button>
            ) : null}
          </div>

          {p?.lat && p?.lng ? (
            <div className="pt-1">
              <FleetMap
                pontos={[
                  {
                    id: p.id,
                    lat: p.lat,
                    lng: p.lng,
                    titulo: `#${p.ordem} ${p.cliente}`,
                    subtitulo: p.morada,
                    cor: "#2563eb",
                    ordem: p.ordem,
                  },
                  ...(posicao
                    ? [
                        {
                          id: "meu-local",
                          lat: posicao.lat,
                          lng: posicao.lng,
                          titulo: "Minha Posição Atual",
                          subtitulo: distancia != null ? `${distancia}m até à parada` : undefined,
                          cor: "#16a34a",
                          tipo: "estafeta" as const,
                          iniciais: "EU",
                        },
                      ]
                    : []),
                ]}
                altura={180}
                permiteExpandir
                tituloModal={`Localização · #${p.ordem} ${p.cliente}`}
                descricaoModal={p.morada}
              />
            </div>
          ) : null}

          <Button
            variant="outline"
            className="w-full touch-target text-xs border-dashed"
            asChild
          >
            <a href={`tel:${(p as any)?.telefone || "+351910000000"}`}>
              <PhoneCall className="mr-2 size-4 text-primary" /> Contactar Destinatário
            </a>
          </Button>
          {p?.estado === "pendente" ? (
            <Button
              className="w-full touch-target"
              disabled={aGuardar}
              onClick={() => void iniciar()}
            >
              Iniciar parada
            </Button>
          ) : (
            <p className="text-xs text-muted-foreground">
              Iniciada às {hora(p?.iniciada_em)}
              {p?.concluida_em ? ` · fechada às ${hora(p.concluida_em)}` : ""}
            </p>
          )}
        </CardContent>
      </Card>

      {p?.estado === "concluida" ? (
        <Card className="mt-4 border-success/40 bg-success/5">
          <CardContent className="flex flex-col items-center py-6 text-center space-y-2">
            <SuccessCheck tamanho={48} />
            <h3 className="font-semibold text-base text-success">Parada Concluída com Sucesso</h3>
            <p className="text-xs text-muted-foreground">
              Recebido por {p?.assinatura_nome || "Destinatário"} às {hora(p?.concluida_em)}
            </p>
          </CardContent>
        </Card>
      ) : null}

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Checklist e prova de entrega</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {CHECKLIST.map((c) => (
              <label key={c} className="flex items-center gap-3 text-sm">
                <Checkbox
                  checked={!!itens[c]}
                  onCheckedChange={(v) => setItens((s) => ({ ...s, [c]: v === true }))}
                />
                {c}
              </label>
            ))}
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="assinatura">Recebido por</Label>
              {exigeRecebedor ? (
                <span className="text-[11px] text-destructive font-medium">Obrigatório</span>
              ) : (
                <span className="text-[11px] text-muted-foreground font-normal">Opcional</span>
              )}
            </div>
            <Input
              id="assinatura"
              className="touch-target"
              value={assinatura}
              onChange={(e) => setAssinatura(e.target.value)}
              placeholder="Nome de quem recebeu"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label>Assinatura do destinatário</Label>
              {exigeAssinatura ? (
                <span className="text-[11px] text-destructive font-medium">Obrigatória</span>
              ) : (
                <span className="text-[11px] text-muted-foreground font-normal">Opcional</span>
              )}
            </div>
            {!assinaturaImg ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalAssinaturaAberto(true)}
                className="w-full flex items-center justify-center gap-2 py-5 border-dashed touch-target text-xs font-medium hover:border-primary/50 hover:bg-primary/5"
              >
                <PenTool className="size-4 text-primary" />
                Recolher assinatura em tela cheia
              </Button>
            ) : (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="size-3.5" /> Assinatura digital recolhida
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setModalAssinaturaAberto(true)}
                      className="text-xs text-primary underline hover:text-primary/80"
                    >
                      Ver / Refazer
                    </button>
                    <button
                      type="button"
                      onClick={() => setAssinaturaImg(null)}
                      className="text-xs text-destructive hover:underline"
                    >
                      Remover
                    </button>
                  </div>
                </div>
                <div
                  onClick={() => setModalAssinaturaAberto(true)}
                  className="cursor-pointer rounded-md border border-border bg-white p-2 flex items-center justify-center hover:border-primary transition-colors"
                  title="Clique para rever ou refazer em tela cheia"
                >
                  <img
                    src={assinaturaImg}
                    alt="Assinatura manuscrita recolhida"
                    className="h-16 max-w-full object-contain"
                  />
                </div>
              </div>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            O comprovativo guarda a data, a hora e a localização
            {posicao ? ` (${posicao.lat.toFixed(5)}, ${posicao.lng.toFixed(5)})` : " atual"}.
          </p>
          <FotoInput
            label={exigeFoto ? "Fotografia do comprovativo (Obrigatória)" : "Fotografia do comprovativo"}
            valor={foto}
            onChange={(f) => setFoto(f)}
          />
          {isGod && !dentroDoRaio && temCoords ? (
            <div className="flex items-center gap-2 p-2 bg-warning/10 border border-warning/30 rounded text-xs text-warning-foreground font-mono">
              <Badge variant="outline" className="border-warning text-warning-foreground uppercase text-[10px]">
                God Mode
              </Badge>
              <span>[GOD MODE ACTIVE: GEOFENCE BYPASS]</span>
            </div>
          ) : null}

          {/* Painel de Requisitos e Critérios da Empresa */}
          <div className="rounded-lg border border-border bg-muted/40 p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">Critérios para conclusão</span>
              {todosRequisitosAtendidos ? (
                <span className="text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 className="size-3.5" /> Requisitos cumpridos
                </span>
              ) : (
                <span className="text-amber-600 font-medium flex items-center gap-1">
                  <AlertCircle className="size-3.5" /> Pendências ativas
                </span>
              )}
            </div>

            <div className="space-y-1.5 pt-0.5">
              <div className={cn("flex items-center justify-between", checklistOk ? "text-emerald-600" : "text-muted-foreground")}>
                <span className="flex items-center gap-1.5">
                  {checklistOk ? <CheckCircle2 className="size-3.5 shrink-0" /> : <div className="size-3.5 rounded-full border border-muted-foreground/40 shrink-0" />}
                  Checklist operacional ({Object.values(itens).filter(Boolean).length}/3)
                </span>
                <span className="text-[11px] font-medium text-destructive">Essencial</span>
              </div>

              {exigeRecebedor ? (
                <div className={cn("flex items-center justify-between", recebedorOk ? "text-emerald-600" : "text-amber-600")}>
                  <span className="flex items-center gap-1.5">
                    {recebedorOk ? <CheckCircle2 className="size-3.5 shrink-0" /> : <AlertCircle className="size-3.5 shrink-0 text-amber-500" />}
                    Nome de quem recebeu
                  </span>
                  <span className="text-[11px] font-medium text-destructive">Obrigatório</span>
                </div>
              ) : null}

              {exigeAssinatura ? (
                <div className={cn("flex items-center justify-between", assinaturaOk ? "text-emerald-600" : "text-amber-600")}>
                  <span className="flex items-center gap-1.5">
                    {assinaturaOk ? <CheckCircle2 className="size-3.5 shrink-0" /> : <AlertCircle className="size-3.5 shrink-0 text-amber-500" />}
                    Assinatura em tela cheia
                  </span>
                  <span className="text-[11px] font-medium text-destructive">Obrigatória</span>
                </div>
              ) : null}

              {exigeFoto ? (
                <div className={cn("flex items-center justify-between", fotoOk ? "text-emerald-600" : "text-amber-600")}>
                  <span className="flex items-center gap-1.5">
                    {fotoOk ? <CheckCircle2 className="size-3.5 shrink-0" /> : <AlertCircle className="size-3.5 shrink-0 text-amber-500" />}
                    Fotografia do comprovativo
                  </span>
                  <span className="text-[11px] font-medium text-destructive">Obrigatória</span>
                </div>
              ) : null}
            </div>
          </div>

          <Button
            className="w-full touch-target"
            disabled={aGuardar || p?.estado === "concluida" || !podeConcluir}
            onClick={() => void concluir()}
          >
            Concluir parada
          </Button>
          {!raioValido ? (
            <p className="text-xs text-destructive">
              Conclusão bloqueada fora do raio de tolerância do local (está a {distancia ?? "desconhecida"} m, limite {GEOFENCE_RAIO_M} m).
            </p>
          ) : !todosRequisitosAtendidos ? (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              Conclusão bloqueada: complete o checklist e todos os requisitos exigidos pela empresa.
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Ocorrência</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Ausente, morada não encontrada, recusa do destinatário…"
          />
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="touch-target"
              disabled={aGuardar}
              onClick={() => void insucesso(false)}
            >
              Insucesso
            </Button>
            <Button
              variant="secondary"
              className="touch-target"
              disabled={aGuardar}
              onClick={() => void insucesso(true)}
            >
              Logística reversa
            </Button>
          </div>
        </CardContent>
      </Card>

      <SignatureFullScreenModal
        aberto={modalAssinaturaAberto}
        onFechar={() => setModalAssinaturaAberto(false)}
        onSalvar={(png, nome) => {
          setAssinaturaImg(png);
          if (nome && !assinatura.trim()) {
            setAssinatura(nome);
          }
          toast.success("Assinatura recolhida com sucesso.");
        }}
        assinaturaAtual={assinaturaImg}
        nomeRecebedor={assinatura}
        onNomeRecebedorChange={setAssinatura}
        titulo="Coleta de Assinatura"
        subtitulo={p ? `#${p.ordem} · ${p.cliente} (${p.morada})` : undefined}
      />
    </MobileShell>
  );
}
