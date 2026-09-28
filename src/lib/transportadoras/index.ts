/**
 * Ponto de entrada do sistema de transportadoras.
 *
 * Para trocar de adapter (ex: quando tiver API CTT):
 *   1. Importar CttApiAdapter
 *   2. Substituir `adapterAtivo` abaixo
 *   3. Zero alterações no resto da app
 *
 * ADAPTER ATIVO: OCR local (não requer API externa)
 * ADAPTER PREPARADO: CttApiAdapter (requer contrato CTT)
 */

import type { ITransportadoraAdapter, DadosEncomenda } from "./tipos";
// import { CttApiAdapter } from "./ctt-adapter"; // <- descomentar quando tiver contrato CTT

// Adapter nulo — retorna null, a app usa o OCR como fallback
const adapterNulo: ITransportadoraAdapter = {
  async buscarEncomenda(_codigo: string): Promise<DadosEncomenda | null> {
    return null;
  },
};

// ================================================================
// TROCA AQUI quando tiver API CTT:
// const adapterAtivo: ITransportadoraAdapter = new CttApiAdapter();
// ================================================================
const adapterAtivo: ITransportadoraAdapter = adapterNulo;

export { adapterAtivo };
export type { DadosEncomenda, ITransportadoraAdapter };
