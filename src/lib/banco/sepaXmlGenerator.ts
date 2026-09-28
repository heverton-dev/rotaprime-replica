/**
 * Gerador de Arquivo de Remessa Bancária SEPA Credit Transfer (ISO 20022 pain.001.001.03).
 * Utilizado para pagamentos em lote de estafetas e prestadores de serviço em Portugal e na Zona Euro.
 */

export interface DestinatarioSepa {
  id: string;
  nome: string;
  iban: string;
  valor: number;
  referencia?: string;
}

export interface ConfiguracaoEmpresaSepa {
  nomeEmpresa: string;
  nifEmpresa: string;
  ibanOrdenante: string;
  bicOrdenante?: string;
}

/**
 * Limpa espaços e formata IBAN em caixa alta.
 */
export function normalizarIban(iban: string): string {
  return iban.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

/**
 * Validação sintática de IBAN português (PT50 + 21 dígitos numéricos = 25 caracteres).
 */
export function validarIbanPt(iban: string): boolean {
  const limpo = normalizarIban(iban);
  if (limpo.startsWith("PT50")) {
    return limpo.length === 25 && /^[0-9]+$/.test(limpo.substring(4));
  }
  return limpo.length >= 15 && limpo.length <= 34;
}

/**
 * Escapa caracteres especiais para inserção segura em XML.
 */
function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Gera o documento SEPA ISO 20022 pain.001.001.03 completo em formato XML.
 */
export function gerarSepaXml(
  destinatarios: DestinatarioSepa[],
  empresa: ConfiguracaoEmpresaSepa,
): { xml: string; totalRegistos: number; valorTotal: number; msgId: string } {
  const agora = new Date();
  const timestampIso = agora.toISOString().replace(/[-:]/g, "").slice(0, 15);
  const msgId = `PRIME-SEPA-${timestampIso}`;
  const dataExecucao = agora.toISOString().slice(0, 10);

  const destinatariosValidos = destinatarios.filter(
    (d) => d.valor > 0 && normalizarIban(d.iban).length >= 15,
  );

  const valorTotal = destinatariosValidos.reduce((acc, d) => acc + d.valor, 0);
  const totalRegistos = destinatariosValidos.length;

  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.03" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <CstmrCdtTrfInitn>
    <GrpHdr>
      <MsgId>${escapeXml(msgId)}</MsgId>
      <CreDtTm>${agora.toISOString()}</CreDtTm>
      <NbOfTxs>${totalRegistos}</NbOfTxs>
      <CtrlSum>${valorTotal.toFixed(2)}</CtrlSum>
      <InitgPty>
        <Nm>${escapeXml(empresa.nomeEmpresa)}</Nm>
        <Id>
          <OrgId>
            <Othr>
              <Id>${escapeXml(empresa.nifEmpresa)}</Id>
            </Othr>
          </OrgId>
        </Id>
      </InitgPty>
    </GrpHdr>
    <PmtInf>
      <PmtInfId>PMT-${escapeXml(msgId)}</PmtInfId>
      <PmtMtd>TRF</PmtMtd>
      <NbOfTxs>${totalRegistos}</NbOfTxs>
      <CtrlSum>${valorTotal.toFixed(2)}</CtrlSum>
      <PmtTpInf>
        <SvcLvl>
          <Cd>SEPA</Cd>
        </SvcLvl>
      </PmtTpInf>
      <ReqdExctnDt>${dataExecucao}</ReqdExctnDt>
      <Dbtr>
        <Nm>${escapeXml(empresa.nomeEmpresa)}</Nm>
      </Dbtr>
      <DbtrAcct>
        <Id>
          <IBAN>${normalizarIban(empresa.ibanOrdenante)}</IBAN>
        </Id>
        <Ccy>EUR</Ccy>
      </DbtrAcct>
      <DbtrAgt>
        <FinInstnId>
          ${empresa.bicOrdenante ? `<BIC>${escapeXml(empresa.bicOrdenante)}</BIC>` : "<Othr><Id>NOTPROVIDED</Id></Othr>"}
        </FinInstnId>
      </DbtrAgt>
      <ChrgBr>SLEV</ChrgBr>
      ${destinatariosValidos
        .map(
          (d, idx) => `
      <CdtTrfTxInf>
        <PmtId>
          <EndToEndId>E2E-${escapeXml(msgId)}-${idx + 1}</EndToEndId>
        </PmtId>
        <Amt>
          <InstdAmt Ccy="EUR">${d.valor.toFixed(2)}</InstdAmt>
        </Amt>
        <CdtrAgt>
          <FinInstnId>
            <Othr>
              <Id>NOTPROVIDED</Id>
            </Othr>
          </FinInstnId>
        </CdtrAgt>
        <Cdtr>
          <Nm>${escapeXml(d.nome || "Beneficiário")}</Nm>
        </Cdtr>
        <CdtrAcct>
          <Id>
            <IBAN>${normalizarIban(d.iban)}</IBAN>
          </Id>
        </CdtrAcct>
        <RmtInf>
          <Ustrd>${escapeXml(d.referencia || `Liquidacao Prime Router ${d.id.substring(0, 8)}`)}</Ustrd>
        </RmtInf>
      </CdtTrfTxInf>`,
        )
        .join("")}
    </PmtInf>
  </CstmrCdtTrfInitn>
</Document>`;

  return {
    xml: xmlContent,
    totalRegistos,
    valorTotal,
    msgId,
  };
}

/**
 * Dispara o download direto do arquivo .xml no navegador do usuário.
 */
export function descarregarArquivoXml(conteudoXml: string, nomeArquivo: string) {
  const blob = new Blob([conteudoXml], { type: "application/xml;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeArquivo.endsWith(".xml") ? nomeArquivo : `${nomeArquivo}.xml`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
