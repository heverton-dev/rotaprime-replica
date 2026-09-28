/**
 * Camada partilhada: elementos comuns e padronizados da aplicação.
 * Importe sempre a partir de "@/shared".
 */
export * from "./tones";
export * from "./format";
export * from "./imagem";
export { abrirPdf, criarPdf, exportarRelatorioPdf, type OpcoesRelatorioPdf } from "./pdf";
export { BotaoExportarPdf } from "./ui/BotaoExportarPdf";
export { useVersaoTema } from "./hooks/useVersaoTema";
export { usePaginacao, TAMANHOS_PAGINA, type TamanhoPagina } from "./hooks/usePaginacao";
export { StatusBadge } from "./ui/StatusBadge";
export { KpiStrip, type Kpi } from "./ui/KpiStrip";
export { DataField, DataRow } from "./ui/DataField";
export { Section, EmptyState } from "./ui/Section";
export { FormField, InlineEditField } from "./ui/FormField";
export { DataTable, type Coluna } from "./ui/DataTable";
export { PagedList } from "./ui/PagedList";
export { Paginacao } from "./ui/Paginacao";
export { ListSkeleton, StatSkeleton } from "./ui/Skeletons";
export { Modal, ConfirmDialog } from "./ui/Modal";
export { IconButton } from "./ui/IconButton";
export {
  FilterBar,
  FiltroSelect,
  PeriodoFiltro,
  periodoRapido,
  textoPeriodo,
  hojeISO,
  PERIODOS_RAPIDOS,
  type Periodo,
  type FiltroAtivo,
} from "./ui/FilterBar";
export { CampoData, isoLocal, dataDeIso, dataCurta } from "./ui/CampoData";
export { SegmentedTabs, type OpcaoSegmento } from "./ui/SegmentedTabs";
export { ContextoMovel, useContextoMovel } from "./ui/contextoMovel";
export { AnimatedNumber } from "./ui/AnimatedNumber";
export { SuccessCheck } from "./ui/SuccessCheck";
export { FotoInput } from "./ui/FotoInput";
export { SearchInput } from "./ui/SearchInput";
export { MobileFilterPills, type MobileFilterPillItem } from "./ui/MobileFilterPills";
export { MobilePagedCardList } from "./ui/MobilePagedCardList";
export { Logo } from "./ui/Logo";
export { PageHeader } from "./ui/PageHeader";
export { AcoesCabecalho, type ItemAcaoCabecalho } from "./ui/AcoesCabecalho";
