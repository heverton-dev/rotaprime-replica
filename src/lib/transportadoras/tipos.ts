/**
 * Tipos partilhados para todos os adapters de transportadoras.
 * Quando a API comercial CTT estiver disponível, apenas o adapter muda —
 * o resto da aplicação continua igual.
 */

export interface DadosEncomenda {
  codigo: string;
  destinatario?: string;
  morada?: string;
  codigoPostal?: string;
  localidade?: string;
  estado?: EstadoEncomenda;
  historico?: EventoRastreio[];
  transportadora: "ctt" | "dhl" | "dpd" | "fedex" | "outro";
}

export type EstadoEncomenda =
  | "pendente"
  | "em_transito"
  | "em_distribuicao"
  | "entregue"
  | "tentativa_falhada"
  | "devolvido"
  | "desconhecido";

export interface EventoRastreio {
  data: string; // ISO 8601
  descricao: string;
  local?: string;
}

/** Interface que todos os adapters devem implementar */
export interface ITransportadoraAdapter {
  /** Devolve null se o código não for reconhecido ou se o serviço estiver indisponível */
  buscarEncomenda(codigo: string): Promise<DadosEncomenda | null>;
}
