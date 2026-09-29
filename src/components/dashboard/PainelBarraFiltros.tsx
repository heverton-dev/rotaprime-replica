import {
  FilterBar,
  FiltroSelect,
  PeriodoFiltro,
  SearchInput,
  type FiltroAtivo,
  type Periodo,
} from "@/shared";

interface OpcaoSelect {
  valor: string;
  label: string;
}

interface PainelBarraFiltrosProps {
  filtrosAtivos: FiltroAtivo[];
  limparFiltros: () => void;
  busca: string;
  setBusca: (v: string) => void;
  periodo: Periodo;
  setPeriodo: (p: Periodo) => void;
  estado: string;
  setEstado: (e: string) => void;
  opcoesEstado: OpcaoSelect[];
  rotaId: string;
  setRotaId: (r: string) => void;
  opcoesRota: OpcaoSelect[];
  estafetaId: string;
  setEstafetaId: (e: string) => void;
  opcoesEstafeta: OpcaoSelect[];
  veiculoId: string;
  setVeiculoId: (v: string) => void;
  opcoesVeiculo: OpcaoSelect[];
}

export function PainelBarraFiltros({
  filtrosAtivos,
  limparFiltros,
  busca,
  setBusca,
  periodo,
  setPeriodo,
  estado,
  setEstado,
  opcoesEstado,
  rotaId,
  setRotaId,
  opcoesRota,
  estafetaId,
  setEstafetaId,
  opcoesEstafeta,
  veiculoId,
  setVeiculoId,
  opcoesVeiculo,
}: PainelBarraFiltrosProps) {
  return (
    <FilterBar ativos={filtrosAtivos} onLimpar={limparFiltros}>
      <div className="flex w-full flex-col gap-2.5">
        {/* Linha 1: Pesquisa Rápida e Filtro de Período */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full">
          <div className="flex-1 min-w-0">
            <SearchInput
              placeholder="Pesquisar rota por nome…"
              valor={busca}
              onChange={setBusca}
              className="w-full sm:w-full sm:max-w-none"
            />
          </div>
          <div className="shrink-0 w-full sm:w-auto">
            <PeriodoFiltro valor={periodo} onChange={setPeriodo} idPrefixo="painel" />
          </div>
        </div>

        {/* Linha 2: Seletores Operacionais em Grid Simétrico */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 w-full">
          <FiltroSelect
            rotulo="Estado"
            valor={estado}
            onChange={setEstado}
            opcoes={opcoesEstado}
            className="w-full min-w-0"
          />
          <FiltroSelect
            rotulo="Rota"
            valor={rotaId}
            onChange={setRotaId}
            opcoes={opcoesRota}
            className="w-full min-w-0"
          />
          <FiltroSelect
            rotulo="Estafeta"
            valor={estafetaId}
            onChange={setEstafetaId}
            opcoes={opcoesEstafeta}
            className="w-full min-w-0"
          />
          <FiltroSelect
            rotulo="Viatura"
            valor={veiculoId}
            onChange={setVeiculoId}
            opcoes={opcoesVeiculo}
            className="w-full min-w-0"
          />
        </div>
      </div>
    </FilterBar>
  );
}
