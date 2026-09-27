/**
 * Camada partilhada: elementos comuns e padronizados da aplicação.
 * Importe sempre a partir de "@/shared".
 */
export * from "./tones";
export * from "./format";
export * from "./imagem";
export { useVersaoTema } from "./hooks/useVersaoTema";
export { usePaginacao, TAMANHOS_PAGINA, type TamanhoPagina } from "./hooks/usePaginacao";
export { StatusBadge } from "./ui/StatusBadge";
export { StatCard } from "./ui/StatCard";
export { DataField, DataRow } from "./ui/DataField";
export { Section, EmptyState } from "./ui/Section";
export { FormField, InlineEditField } from "./ui/FormField";
export { DataTable, type Coluna } from "./ui/DataTable";
export { PagedList } from "./ui/PagedList";
export { Paginacao } from "./ui/Paginacao";
export { ListSkeleton, StatSkeleton } from "./ui/Skeletons";
export { Modal, ConfirmDialog } from "./ui/Modal";
export { IconButton } from "./ui/IconButton";
export { FilterBar, PeriodoFiltro, periodoRapido, hojeISO, PERIODOS_RAPIDOS, type Periodo } from "./ui/FilterBar";
export { SegmentedTabs, type OpcaoSegmento } from "./ui/SegmentedTabs";
export { AnimatedNumber } from "./ui/AnimatedNumber";
export { SuccessCheck } from "./ui/SuccessCheck";
export { FotoInput } from "./ui/FotoInput";
export { SearchInput } from "./ui/SearchInput";
export { PageHeader } from "./ui/PageHeader";
export { Logo } from "./ui/Logo";
