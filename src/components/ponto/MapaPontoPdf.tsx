import { exportarRelatorioPdf } from "@/shared";
import { type CercaArmazem } from "@/lib/ponto/geofence";

export interface RegistoPontoExportacao {
  data: string;
  estafetaNome: string;
  entrada: string;
  saida: string;
  horasNormais: number;
  horasExtras: number;
  geofenceValido: boolean;
  distanciaArmazemMetros: number;
  alertaDescanso?: boolean;
}

export async function exportarMapaPontoACT({
  mesAno,
  estafetaNome,
  registos,
  armazem,
}: {
  mesAno: string;
  estafetaNome?: string;
  registos: RegistoPontoExportacao[];
  armazem?: CercaArmazem;
}) {
  const totalHorasNormais = registos.reduce((acc, r) => acc + r.horasNormais, 0);
  const totalHorasExtras = registos.reduce((acc, r) => acc + r.horasExtras, 0);
  const totalDias = registos.length;
  const conformidadeGeofence = Math.round(
    (registos.filter((r) => r.geofenceValido).length / Math.max(1, totalDias)) * 100
  );

  await exportarRelatorioPdf({
    titulo: "Mapa de Horário e Registo de Tempos de Trabalho (ACT)",
    subtitulo: `Período: ${mesAno} · ${estafetaNome ? `Colaborador: ${estafetaNome}` : "Todos os Estafetas"} · Base: ${armazem?.nome || "Lisboa"}`,
    kpis: [
      { label: "Dias Registados", valor: totalDias },
      { label: "Horas Normais", valor: `${totalHorasNormais.toFixed(1)}h` },
      { label: "Horas Suplementares", valor: `${totalHorasExtras.toFixed(1)}h` },
      { label: "Geofencing Base", valor: `${conformidadeGeofence}%` },
    ],
    colunas: [
      "Data",
      "Colaborador",
      "Entrada",
      "Saída",
      "Normais",
      "Extras",
      "Geofence Base",
    ],
    linhas: registos.map((r) => [
      r.data,
      r.estafetaNome,
      r.entrada,
      r.saida || "Em curso",
      `${r.horasNormais.toFixed(1)}h`,
      `${r.horasExtras.toFixed(1)}h`,
      r.geofenceValido
        ? `Validado (${r.distanciaArmazemMetros}m)`
        : `Fora da cerca (+${r.distanciaArmazemMetros}m)`,
    ]),
    nomeArquivo: `mapa-ponto-act-${mesAno.replace("/", "-")}`,
  });
}
