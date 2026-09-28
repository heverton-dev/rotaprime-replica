import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { AdminShell } from "@/components/AdminShell";
import {
  KpiStrip,
  StatusBadge,
  BotaoExportarPdf,
  exportarRelatorioPdf,
  FilterBar,
  FiltroSelect,
  SearchInput,
  Paginacao,
  usePaginacao,
  AcoesCabecalho,
  type FiltroAtivo,
} from "@/shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, ShieldCheck, Building2, AlertCircle, CheckCircle2, FileDown } from "lucide-react";
import { toast } from "sonner";
import { euro } from "@/lib/domain";
import {
  gerarSaftXml,
  EMPRESA_DSP_PADRAO,
  type DocumentoFaturacao,
} from "@/lib/fiscal/saft-generator";
import {
  validarConteudoSaftXml,
  type ResultadoValidacaoSaft,
} from "@/lib/fiscal/validadorSaftXsd";

export const Route = createFileRoute("/_authenticated/saft")({
  head: () => ({
    meta: [
      { title: "Exportação SAF-T (PT)" },
      {
        name: "description",
        content: "Emissão de ficheiro fiscal SAF-T PT de faturação e autofaturação de estafetas segundo as normas da Autoridade Tributária.",
      },
    ],
  }),
  component: SaftPage,
});

function SaftPage() {
  const [periodo, setPeriodo] = useState("2026-09");
  const [tipoFiltro, setTipoFiltro] = useState("todos");
  const [pesquisa, setPesquisa] = useState("");

  // Documentos fiscais gerados no período
  const [documentos] = useState<DocumentoFaturacao[]>([
    {
      numeroDocumento: "FT 2026/001",
      dataEmissao: "2026-09-15",
      clienteNif: "500077568",
      clienteNome: "CTT Expresso - Serviços Postais e Logística S.A.",
      valorBase: 3840.5,
      taxaIva: 23,
      valorIva: 883.32,
      totalComIva: 4723.82,
      tipoDocumento: "FT",
    },
    {
      numeroDocumento: "FT 2026/002",
      dataEmissao: "2026-09-20",
      clienteNif: "502390883",
      clienteNome: "DPD Portugal - Transporte Expresso Lda",
      valorBase: 2450.0,
      taxaIva: 23,
      valorIva: 563.5,
      totalComIva: 3013.5,
      tipoDocumento: "FT",
    },
    {
      numeroDocumento: "AF 2026/012",
      dataEmissao: "2026-09-25",
      clienteNif: "234567890",
      clienteNome: "João Manuel dos Santos (Autofaturação Estafeta)",
      valorBase: 1250.0,
      taxaIva: 0,
      valorIva: 0.0,
      totalComIva: 1250.0,
      tipoDocumento: "AF",
    },
  ]);

  const documentosFiltrados = useMemo(() => {
    return documentos.filter((d) => {
      if (tipoFiltro !== "todos" && d.tipoDocumento !== tipoFiltro) return false;
      if (pesquisa.trim()) {
        const termo = pesquisa.trim().toLowerCase();
        return (
          d.numeroDocumento.toLowerCase().includes(termo) ||
          d.clienteNome.toLowerCase().includes(termo) ||
          d.clienteNif.includes(termo)
        );
      }
      return true;
    });
  }, [documentos, tipoFiltro, pesquisa]);

  const paginacao = usePaginacao(documentosFiltrados);

  const filtrosAtivos: FiltroAtivo[] = [];
  if (tipoFiltro !== "todos") {
    filtrosAtivos.push({
      id: "tipo",
      label: `Tipo: ${tipoFiltro === "FT" ? "Faturas (FT)" : "Autofaturação (AF)"}`,
      onRemover: () => setTipoFiltro("todos"),
    });
  }

  const totalBase = documentosFiltrados.reduce((a, b) => a + b.valorBase, 0);
  const totalIva = documentosFiltrados.reduce((a, b) => a + b.valorIva, 0);
  const totalGeral = documentosFiltrados.reduce((a, b) => a + b.totalComIva, 0);

  const [resultadoValidacao, setResultadoValidacao] = useState<ResultadoValidacaoSaft | null>(null);

  function executarValidacao(): boolean {
    const xml = gerarSaftXml({
      empresa: EMPRESA_DSP_PADRAO,
      mesAno: periodo,
      documentos,
    });
    const res = validarConteudoSaftXml(xml);
    setResultadoValidacao(res);
    if (res.valido) {
      toast.success("Esquema SAF-T (PT) 1.04_01 validado com sucesso pela Portaria 302/2016!");
    } else {
      toast.error(`Inconformidade fiscal: ${res.erros.length} erro(s) no ficheiro SAF-T.`);
    }
    return res.valido;
  }

  function descarregarSaft() {
    try {
      const xml = gerarSaftXml({
        empresa: EMPRESA_DSP_PADRAO,
        mesAno: periodo,
        documentos,
      });

      const res = validarConteudoSaftXml(xml);
      setResultadoValidacao(res);

      if (!res.valido) {
        toast.warning("Atenção: Existem inconformidades no ficheiro SAF-T gerado.");
      }

      const blob = new Blob([xml], { type: "application/xml;charset=windows-1252" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `SAF-T_PT_${periodo}.xml`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success(`Ficheiro SAF-T_PT_${periodo}.xml descarregado com sucesso!`);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao gerar ficheiro SAF-T.");
    }
  }

  async function exportarPdfFiscal() {
    await exportarRelatorioPdf({
      titulo: `Espelho Fiscal SAF-T (PT) — ${periodo}`,
      subtitulo: `Empresa: ${EMPRESA_DSP_PADRAO.nome} · NIF: ${EMPRESA_DSP_PADRAO.nif}`,
      kpis: [
        { label: "Documentos", valor: String(documentosFiltrados.length) },
        { label: "Incidência (Base)", valor: euro(totalBase) },
        { label: "IVA Liquidado", valor: euro(totalIva) },
        { label: "Total com IVA", valor: euro(totalGeral) },
      ],
      tabelas: [
        {
          titulo: "Documentos Fiscais Auditados",
          colunas: ["Nº Documento", "Data", "Tipo", "Entidade", "Base (€)", "Total (€)"],
          linhas: documentosFiltrados.map((d) => [
            d.numeroDocumento,
            d.dataEmissao,
            d.tipoDocumento === "AF" ? "Autofaturação" : "Fatura",
            `${d.clienteNome} (${d.clienteNif})`,
            euro(d.valorBase),
            euro(d.totalComIva),
          ]),
        },
      ],
    });
  }

  return (
    <AdminShell
      titulo="Módulo Fiscal SAF-T (PT)"
      descricao="Exportação do ficheiro oficial de auditoria fiscal em formato XML normalizado pela Autoridade Tributária e Aduaneira (Portaria 302/2016)."
      acoes={
        <AcoesCabecalho
          principal={{
            label: "Descarregar SAF-T XML",
            icone: <Download className="size-4" />,
            onClick: descarregarSaft,
          }}
          secundarias={[
            {
              label: "Validar Esquema AT",
              icone: <ShieldCheck className="size-4 text-emerald-600" />,
              onClick: executarValidacao,
            },
            {
              label: "Exportar PDF Fiscal",
              icone: <FileDown className="size-4 text-primary" />,
              onClick: () => void exportarPdfFiscal(),
            },
          ]}
        />
      }
    >
      <div className="space-y-6">
        {/* Identificação Fiscal */}
        <div className="rounded-xl border border-border bg-card p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Building2 className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{EMPRESA_DSP_PADRAO.nome}</p>
              <p className="text-xs text-muted-foreground">
                NIF: {EMPRESA_DSP_PADRAO.nif} · Morada: {EMPRESA_DSP_PADRAO.morada}, {EMPRESA_DSP_PADRAO.cidade}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-medium">Período Fiscal:</span>
            <input
              type="month"
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-1.5 text-xs font-semibold"
            />
          </div>
        </div>

        {/* Banner de Validação do Esquema AT */}
        {resultadoValidacao && (
          <div
            className={`rounded-xl border p-4 flex items-start gap-3 transition-colors ${
              resultadoValidacao.valido
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200"
                : "border-rose-500/30 bg-rose-500/10 text-rose-950 dark:text-rose-200"
            }`}
          >
            {resultadoValidacao.valido ? (
              <CheckCircle2 className="size-5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
            ) : (
              <AlertCircle className="size-5 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" />
            )}
            <div className="space-y-1">
              <p className="text-sm font-semibold">
                {resultadoValidacao.valido
                  ? "SAF-T (PT) 1.04_01 Em Total Conformidade Legal"
                  : `Inconformidades Fiscais Detetadas (${resultadoValidacao.erros.length})`}
              </p>
              <p className="text-xs text-muted-foreground">
                {resultadoValidacao.valido
                  ? "Todas as regras da Portaria 302/2016, integridade de NIFs, moedas e bases tributárias foram validadas com sucesso."
                  : resultadoValidacao.erros.join(" | ")}
              </p>
            </div>
          </div>
        )}

        {/* Barra de Filtros Padronizada */}
        <FilterBar
          ativos={filtrosAtivos}
          onLimpar={() => {
            setTipoFiltro("todos");
            setPesquisa("");
          }}
        >
          <SearchInput
            valor={pesquisa}
            onChange={setPesquisa}
            placeholder="Pesquisar por nº de documento, cliente ou NIF..."
          />
          <FiltroSelect
            label="Tipo"
            valor={tipoFiltro}
            onChange={setTipoFiltro}
            opcoes={[
              { valor: "todos", label: "Todos os documentos" },
              { valor: "FT", label: "Faturas a Clientes (FT)" },
              { valor: "AF", label: "Autofaturação a Estafetas (AF)" },
            ]}
          />
        </FilterBar>

        {/* KPIs Fiscais */}
        <KpiStrip
          ariaLabel="Resumo fiscal do mês"
          itens={[
            { label: "Documentos Emitidos", valor: String(documentosFiltrados.length) },
            { label: "Incidência (Base)", valor: euro(totalBase) },
            { label: "IVA Liquidado", valor: euro(totalIva) },
            { label: "Total com IVA", valor: euro(totalGeral), tone: "success" },
          ]}
        />

        {/* Tabela de Documentos Incluídos no SAF-T */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span>Documentos Certificados do Período ({documentosFiltrados.length})</span>
              <span className="text-xs font-normal text-muted-foreground flex items-center gap-1">
                <ShieldCheck className="size-3.5 text-success" /> Encadeamento Hash Conforme AT
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nº Documento</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Entidade / Contratante</TableHead>
                  <TableHead className="text-right">Valor Base</TableHead>
                  <TableHead className="text-right">Taxa IVA</TableHead>
                  <TableHead className="text-right">Total com IVA</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginacao.visiveis.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center text-xs text-muted-foreground">
                      Nenhum documento fiscal encontrado para os filtros selecionados.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginacao.visiveis.map((d, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-mono text-xs font-semibold">{d.numeroDocumento}</TableCell>
                      <TableCell className="text-xs">{d.dataEmissao}</TableCell>
                      <TableCell>
                        {d.tipoDocumento === "AF" ? (
                          <StatusBadge label="Autofaturação" tone="info" />
                        ) : (
                          <StatusBadge label="Fatura" tone="success" />
                        )}
                      </TableCell>
                      <TableCell className="text-xs">
                        <span className="font-medium text-foreground">{d.clienteNome}</span>
                        <span className="block text-[11px] text-muted-foreground font-mono">
                          NIF {d.clienteNif}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs">{euro(d.valorBase)}</TableCell>
                      <TableCell className="text-right text-xs">
                        {d.taxaIva === 0 ? "Isento (Art. 9º)" : `${d.taxaIva}%`}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                        {euro(d.totalComIva)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            <div className="p-3 border-t">
              <Paginacao estado={paginacao} />
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
