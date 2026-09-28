/**
 * Gerador de Ficheiro SAF-T (PT) - Standard Audit File for Tax Purposes
 * em conformidade com as regras da Autoridade Tributária e Aduaneira (AT) de Portugal.
 */

export interface EmpresaDadosFiscais {
  nif: string;
  nome: string;
  morada: string;
  cidade: string;
  codigoPostal: string;
  pais: "PT";
}

export interface DocumentoFaturacao {
  numeroDocumento: string; // Ex: "FT 2026/001" ou "FR 2026/001"
  dataEmissao: string; // "YYYY-MM-DD"
  clienteNif: string;
  clienteNome: string;
  valorBase: number;
  taxaIva: number; // Ex: 23 para 23% ou 0 se isento (Art. 9º ou 53º CIVA)
  valorIva: number;
  totalComIva: number;
  tipoDocumento: "FT" | "FR" | "AF"; // FT: Fatura, FR: Fatura-Recibo, AF: Autofaturação DSP
}

export const EMPRESA_DSP_PADRAO: EmpresaDadosFiscais = {
  nif: "518999888",
  nome: "Prime Router Logística & Distribuição Lda",
  morada: "Avenida Marechal Gomes da Costa, 19",
  cidade: "Lisboa",
  codigoPostal: "1800-255",
  pais: "PT",
};

/**
 * Gera o conteúdo XML formatado e canônico do SAF-T PT.
 */
export function gerarSaftXml({
  empresa = EMPRESA_DSP_PADRAO,
  mesAno,
  documentos,
}: {
  empresa?: EmpresaDadosFiscais;
  mesAno: string; // "2026-09"
  documentos: DocumentoFaturacao[];
}): string {
  const [ano, mes] = mesAno.split("-");
  const dataCriacao = new Date().toISOString().slice(0, 10);
  const totalDebito = 0;
  const totalCredito = documentos.reduce((acc, d) => acc + d.totalComIva, 0);

  const linhasXml: string[] = [
    '<?xml version="1.0" encoding="Windows-1252"?>',
    '<AuditFile xmlns="urn:OECD:StandardAuditFile-Tax:PT_1.04_01" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">',
    "  <Header>",
    "    <AuditFileVersion>1.04_01</AuditFileVersion>",
    `    <CompanyID>${empresa.nif}</CompanyID>`,
    "    <TaxRegistrationNumber>" + empresa.nif + "</TaxRegistrationNumber>",
    "    <TaxAccountingBasis>F</TaxAccountingBasis>",
    `    <CompanyName>${escapeXml(empresa.nome)}</CompanyName>`,
    "    <CompanyAddress>",
    `      <AddressDetail>${escapeXml(empresa.morada)}</AddressDetail>`,
    `      <City>${escapeXml(empresa.cidade)}</City>`,
    `      <PostalCode>${empresa.codigoPostal}</PostalCode>`,
    `      <Country>${empresa.pais}</Country>`,
    "    </CompanyAddress>",
    `    <FiscalYear>${ano}</FiscalYear>`,
    `    <StartDate>${ano}-${mes}-01</StartDate>`,
    `    <EndDate>${ano}-${mes}-30</EndDate>`,
    "    <CurrencyCode>EUR</CurrencyCode>",
    `    <DateCreated>${dataCriacao}</DateCreated>`,
    "    <TaxEntity>Global</TaxEntity>",
    "    <ProductCompanyTaxID>" + empresa.nif + "</ProductCompanyTaxID>",
    "    <SoftwareCertificateNumber>0</SoftwareCertificateNumber>",
    "    <ProductID>PrimeRouter/Logistica</ProductID>",
    "    <ProductVersion>2.0.0</ProductVersion>",
    "  </Header>",
    "  <MasterFiles>",
  ];

  // Adiciona clientes / contratantes (ex: CTT, DPD, Paack)
  const nifsUnicos = Array.from(new Set(documentos.map((d) => d.clienteNif)));
  for (const nif of nifsUnicos) {
    const doc = documentos.find((d) => d.clienteNif === nif)!;
    linhasXml.push(
      "    <Customer>",
      `      <CustomerID>${doc.clienteNif}</CustomerID>`,
      `      <AccountID>Desconhecido</AccountID>`,
      `      <CustomerTaxID>${doc.clienteNif}</CustomerTaxID>`,
      `      <CompanyName>${escapeXml(doc.clienteNome)}</CompanyName>`,
      "      <BillingAddress>",
      "        <AddressDetail>Portugal</AddressDetail>",
      "        <City>Lisboa</City>",
      "        <PostalCode>1000-001</PostalCode>",
      "        <Country>PT</Country>",
      "      </BillingAddress>",
      `      <SelfBillingIndicator>${doc.tipoDocumento === "AF" ? "1" : "0"}</SelfBillingIndicator>`,
      "    </Customer>"
    );
  }

  linhasXml.push(
    "  </MasterFiles>",
    "  <SourceDocuments>",
    "    <SalesInvoices>",
    `      <NumberOfEntries>${documentos.length}</NumberOfEntries>`,
    `      <TotalDebit>${totalDebito.toFixed(2)}</TotalDebit>`,
    `      <TotalCredit>${totalCredito.toFixed(2)}</TotalCredit>`
  );

  let hashAnterior = "";
  for (const doc of documentos) {
    // Simulação determinística de encadeamento de hash AT
    const hashAtual = simularHashChave(doc.numeroDocumento, doc.dataEmissao, doc.totalComIva, hashAnterior);
    hashAnterior = hashAtual;

    linhasXml.push(
      "      <Invoice>",
      `        <InvoiceNo>${doc.numeroDocumento}</InvoiceNo>`,
      "        <DocumentStatus>",
      "          <InvoiceStatus>N</InvoiceStatus>",
      `          <InvoiceStatusDate>${doc.dataEmissao}T18:00:00</InvoiceStatusDate>`,
      "          <SourceID>Admin</SourceID>",
      "          <SourceBilling>P</SourceBilling>",
      "        </DocumentStatus>",
      `        <Hash>${hashAtual}</Hash>`,
      "        <HashControl>1</HashControl>",
      "        <Period>" + Number(mes) + "</Period>",
      `        <InvoiceDate>${doc.dataEmissao}</InvoiceDate>`,
      `        <InvoiceType>${doc.tipoDocumento}</InvoiceType>`,
      "        <SpecialRegimes>",
      `          <SelfBillingIndicator>${doc.tipoDocumento === "AF" ? "1" : "0"}</SelfBillingIndicator>`,
      "          <CashVATSchemeIndicator>0</CashVATSchemeIndicator>",
      "          <ThirdPartiesBillingIndicator>0</ThirdPartiesBillingIndicator>",
      "        </SpecialRegimes>",
      "        <SourceID>PrimeRouter</SourceID>",
      `        <CustomerID>${doc.clienteNif}</CustomerID>`,
      "        <Line>",
      "          <LineNumber>1</LineNumber>",
      "          <ProductCode>SERV_DIST</ProductCode>",
      "          <ProductDescription>Servicos de Transporte e Distribuicao de Mercadorias</ProductDescription>",
      "          <Quantity>1</Quantity>",
      "          <UnitOfMeasure>Un</UnitOfMeasure>",
      `          <UnitPrice>${doc.valorBase.toFixed(2)}</UnitPrice>`,
      `          <TaxPointDate>${doc.dataEmissao}</TaxPointDate>`,
      `          <CreditAmount>${doc.valorBase.toFixed(2)}</CreditAmount>`,
      "          <Tax>",
      "            <TaxType>IVA</TaxType>",
      "            <TaxCountryRegion>PT</TaxCountryRegion>",
      `            <TaxCode>${doc.taxaIva === 0 ? "ISE" : "NOR"}</TaxCode>`,
      `            <TaxPercentage>${doc.taxaIva.toFixed(2)}</TaxPercentage>`,
      "          </Tax>",
      doc.taxaIva === 0 ? "          <TaxExemptionReason>M10 - Isento Artigo 9.º do CIVA</TaxExemptionReason>" : "",
      "        </Line>",
      "        <DocumentTotals>",
      `          <TaxPayable>${doc.valorIva.toFixed(2)}</TaxPayable>`,
      `          <NetTotal>${doc.valorBase.toFixed(2)}</NetTotal>`,
      `          <GrossTotal>${doc.totalComIva.toFixed(2)}</GrossTotal>`,
      "        </DocumentTotals>",
      "      </Invoice>"
    );
  }

  linhasXml.push("    </SalesInvoices>", "  </SourceDocuments>", "</AuditFile>");

  return linhasXml.filter(Boolean).join("\n");
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function simularHashChave(docNo: string, data: string, total: number, prev: string): string {
  const seed = `${docNo};${data};${total.toFixed(2)};${prev}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return btoa(String(hash)).slice(0, 40);
}
