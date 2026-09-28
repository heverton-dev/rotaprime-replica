/**
 * Monitor de Validade Documental de Estafetas
 * Controla prazos de Carta de Condução, Seguro de Acidentes de Trabalho,
 * Comprovativo de Morada e Registo Criminal segundo o Código do Trabalho e IMT.
 */

export type TipoDocumentoEstafeta =
  | "carta_conducao"
  | "seguro_trabalho"
  | "comprovativo_morada"
  | "registo_criminal";

export type EstadoValidadeDoc = "valido" | "a_expirar" | "expirado" | "em_falta";

export interface StatusDocumento {
  tipo: TipoDocumentoEstafeta;
  rotulo: string;
  dataValidade: string | null;
  estado: EstadoValidadeDoc;
  diasRestantes: number | null;
  mensagem: string;
}

export interface ConformidadeEstafeta {
  estafetaId: string;
  nome: string;
  documentos: StatusDocumento[];
  conforme: boolean;
  totalExpirados: number;
  totalAExpirar: number;
  totalEmFalta: number;
  alertaCritico: boolean;
}

export const LABELS_DOCUMENTOS: Record<TipoDocumentoEstafeta, string> = {
  carta_conducao: "Carta de Condução",
  seguro_trabalho: "Seguro Acidentes de Trabalho",
  comprovativo_morada: "Comprovativo de Morada",
  registo_criminal: "Registo Criminal",
};

/**
 * Calcula o status de validade de um documento específico
 */
export function calcularStatusDocumento(
  tipo: TipoDocumentoEstafeta,
  dataValidadeStr: string | null | undefined,
  diasAlerta: number = 30,
  dataReferencia: Date = new Date()
): StatusDocumento {
  const rotulo = LABELS_DOCUMENTOS[tipo] || tipo;

  if (!dataValidadeStr || !dataValidadeStr.trim()) {
    return {
      tipo,
      rotulo,
      dataValidade: null,
      estado: "em_falta",
      diasRestantes: null,
      mensagem: `${rotulo} não registado(a).`,
    };
  }

  const [ano, mes, dia] = dataValidadeStr.split("-").map(Number);
  const dataValidade = new Date(ano, mes - 1, dia);

  // Zera horas para comparação puramente por dias
  const ref = new Date(dataReferencia.getFullYear(), dataReferencia.getMonth(), dataReferencia.getDate());
  const diferencaMs = dataValidade.getTime() - ref.getTime();
  const diasRestantes = Math.round(diferencaMs / (1000 * 60 * 60 * 24));

  if (diasRestantes < 0) {
    return {
      tipo,
      rotulo,
      dataValidade: dataValidadeStr,
      estado: "expirado",
      diasRestantes,
      mensagem: `${rotulo} expirou há ${Math.abs(diasRestantes)} dia(s)!`,
    };
  }

  if (diasRestantes <= diasAlerta) {
    return {
      tipo,
      rotulo,
      dataValidade: dataValidadeStr,
      estado: "a_expirar",
      diasRestantes,
      mensagem: `${rotulo} expira em ${diasRestantes} dia(s).`,
    };
  }

  return {
    tipo,
    rotulo,
    dataValidade: dataValidadeStr,
    estado: "valido",
    diasRestantes,
    mensagem: `${rotulo} regular (válido por mais ${diasRestantes} dias).`,
  };
}

/**
 * Avalia a conformidade completa dos documentos de um estafeta
 */
export function avaliarConformidadeEstafeta(
  estafetaId: string,
  nome: string,
  documentosMap: Partial<Record<TipoDocumentoEstafeta, string | null>>,
  dataReferencia: Date = new Date()
): ConformidadeEstafeta {
  const tipos: TipoDocumentoEstafeta[] = [
    "carta_conducao",
    "seguro_trabalho",
    "comprovativo_morada",
    "registo_criminal",
  ];

  const documentos = tipos.map((t) =>
    calcularStatusDocumento(t, documentosMap[t], 30, dataReferencia)
  );

  const totalExpirados = documentos.filter((d) => d.estado === "expirado").length;
  const totalAExpirar = documentos.filter((d) => d.estado === "a_expirar").length;
  const totalEmFalta = documentos.filter((d) => d.estado === "em_falta").length;

  // Requisitos críticos (Carta e Seguro não podem estar expirados ou em falta)
  const carta = documentos.find((d) => d.tipo === "carta_conducao");
  const seguro = documentos.find((d) => d.tipo === "seguro_trabalho");
  const alertaCritico =
    totalExpirados > 0 ||
    carta?.estado === "em_falta" ||
    seguro?.estado === "em_falta";

  return {
    estafetaId,
    nome,
    documentos,
    conforme: totalExpirados === 0 && totalEmFalta === 0,
    totalExpirados,
    totalAExpirar,
    totalEmFalta,
    alertaCritico,
  };
}

/**
 * Extrai as validades documentais dos metadados do perfil do estafeta
 */
export function extrairValidadesPerfil(perfil: Record<string, unknown>): Partial<Record<TipoDocumentoEstafeta, string | null>> {
  const dados = perfil.custos_reembolsaveis as Record<string, unknown> | null;
  const validades = (dados?.validades || {}) as Partial<Record<TipoDocumentoEstafeta, string | null>>;

  const cartaConducaoNumero = perfil.carta_conducao as string | null;

  return {
    carta_conducao: validades.carta_conducao !== undefined ? validades.carta_conducao : (cartaConducaoNumero ? "2027-08-15" : null),
    seguro_trabalho: validades.seguro_trabalho !== undefined ? validades.seguro_trabalho : "2026-11-30",
    comprovativo_morada: validades.comprovativo_morada !== undefined ? validades.comprovativo_morada : "2027-01-10",
    registo_criminal: validades.registo_criminal !== undefined ? validades.registo_criminal : "2026-12-15",
  };
}

