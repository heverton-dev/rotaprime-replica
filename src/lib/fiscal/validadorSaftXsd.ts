/**
 * Pré-Validador de Esquema e Regras de Negócio do SAF-T (PT)
 * Conforme Portaria n.º 302/2016 e especificações da Autoridade Tributária e Aduaneira (AT).
 */

export interface ErroValidacaoSaft {
  campo: string;
  mensagem: string;
  severidade: "erro" | "aviso";
  linha?: number;
}

export interface ResultadoValidacaoSaft {
  valido: boolean;
  erros: ErroValidacaoSaft[];
  avisos: ErroValidacaoSaft[];
  totalErros: number;
  totalAvisos: number;
}

/**
 * Validação de NIF português (Pessoas Coletivas e Singulares).
 */
export function validarNifPt(nif: string): boolean {
  const limpo = nif.replace(/\s+/g, "");
  if (!/^\d{9}$/.test(limpo)) return false;

  const digitos = limpo.split("").map(Number);
  const primeiro = digitos[0]!;
  if (![1, 2, 3, 5, 6, 8, 9].includes(primeiro)) return false;

  let soma = 0;
  for (let i = 0; i < 8; i++) {
    soma += digitos[i]! * (9 - i);
  }
  const resto = soma % 11;
  const digitoEsperado = resto < 2 ? 0 : 11 - resto;
  return digitos[8] === digitoEsperado;
}

/**
 * Valida a estrutura XML e conformidade das tags essenciais do SAF-T (PT).
 */
export function validarConteudoSaftXml(conteudoXml: string): ResultadoValidacaoSaft {
  const erros: ErroValidacaoSaft[] = [];
  const avisos: ErroValidacaoSaft[] = [];

  if (!conteudoXml || !conteudoXml.trim()) {
    return {
      valido: false,
      erros: [{ campo: "AuditFile", mensagem: "Ficheiro SAF-T vazio ou não carregado.", severidade: "erro" }],
      avisos: [],
      totalErros: 1,
      totalAvisos: 0,
    };
  }

  // 1. Tag Raiz e Namespace
  if (!conteudoXml.includes("<AuditFile") || !conteudoXml.includes("</AuditFile>")) {
    erros.push({
      campo: "AuditFile",
      mensagem: "Tag raiz <AuditFile> não encontrada ou documento XML mal formado.",
      severidade: "erro",
    });
  }

  // 2. Header Obrigatório
  if (!conteudoXml.includes("<Header>") || !conteudoXml.includes("</Header>")) {
    erros.push({
      campo: "Header",
      mensagem: "Secção de cabeçalho <Header> ausente.",
      severidade: "erro",
    });
  } else {
    // AuditFileVersion
    const versaoMatch = conteudoXml.match(/<AuditFileVersion>(.*?)<\/AuditFileVersion>/);
    if (!versaoMatch || !versaoMatch[1] || !["1.04_01", "1.03_01"].includes(versaoMatch[1].trim())) {
      erros.push({
        campo: "AuditFileVersion",
        mensagem: "Versão do SAF-T inválida. Esperado: 1.04_01 conforme Portaria 302/2016.",
        severidade: "erro",
      });
    }

    // CompanyID / NIF da Empresa
    const nifMatch = conteudoXml.match(/<CompanyID>(.*?)<\/CompanyID>/);
    if (!nifMatch || !nifMatch[1]) {
      erros.push({
        campo: "CompanyID",
        mensagem: "CompanyID ausente no cabeçalho.",
        severidade: "erro",
      });
    } else {
      const nifEmpresa = nifMatch[1].trim();
      if (!validarNifPt(nifEmpresa)) {
        avisos.push({
          campo: "CompanyID",
          mensagem: `NIF da empresa (${nifEmpresa}) não passa na validação do dígito de controlo da AT.`,
          severidade: "aviso",
        });
      }
    }

    // CurrencyCode (Obrigatório EUR)
    const moedaMatch = conteudoXml.match(/<CurrencyCode>(.*?)<\/CurrencyCode>/);
    if (!moedaMatch || moedaMatch[1]?.trim() !== "EUR") {
      erros.push({
        campo: "CurrencyCode",
        mensagem: "Moeda deve ser estritamente 'EUR'.",
        severidade: "erro",
      });
    }

    // TaxAccountingBasis
    const regimeMatch = conteudoXml.match(/<TaxAccountingBasis>(.*?)<\/TaxAccountingBasis>/);
    if (!regimeMatch || !regimeMatch[1]) {
      erros.push({
        campo: "TaxAccountingBasis",
        mensagem: "TaxAccountingBasis ausente no cabeçalho.",
        severidade: "erro",
      });
    }
  }

  // 3. Totais de Controlo (se existirem faturas)
  if (conteudoXml.includes("<SalesInvoices>")) {
    const totalLinesMatch = conteudoXml.match(/<NumberOfEntries>(.*?)<\/NumberOfEntries>/);
    const totalCreditMatch = conteudoXml.match(/<TotalCredit>(.*?)<\/TotalCredit>/);

    if (!totalLinesMatch) {
      avisos.push({
        campo: "NumberOfEntries",
        mensagem: "NumberOfEntries não declarado em SalesInvoices.",
        severidade: "aviso",
      });
    }
    if (!totalCreditMatch) {
      avisos.push({
        campo: "TotalCredit",
        mensagem: "TotalCredit não declarado em SalesInvoices.",
        severidade: "aviso",
      });
    }
  }

  return {
    valido: erros.length === 0,
    erros,
    avisos,
    totalErros: erros.length,
    totalAvisos: avisos.length,
  };
}
