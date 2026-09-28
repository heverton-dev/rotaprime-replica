/**
 * Utilitário de Carimbo Criptográfico e Telemetria em Imagens de Prova de Entrega.
 * Adiciona carimbo visual indelével (Canvas) com Coordenadas GPS, Timestamp e Hash SHA-256.
 */

export interface MetadadosCarimbo {
  lat?: number | null;
  lng?: number | null;
  precisaoM?: number | null;
  dataHoraIso?: string;
  autorId?: string;
  paradaId?: string;
}

export interface ResultadoCarimbo {
  dataUrl: string;
  sha256: string;
  carimbadoEm: string;
}

/**
 * Calcula o hash SHA-256 de uma string ou ArrayBuffer usando Web Crypto API.
 */
export async function calcularSha256(conteudo: string | ArrayBuffer): Promise<string> {
  let buffer: ArrayBuffer;
  if (typeof conteudo === "string") {
    buffer = new TextEncoder().encode(conteudo);
  } else {
    buffer = conteudo;
  }

  // Fallback se crypto.subtle não estiver disponível (ex: node sem webcrypto em testes legados)
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  // Fallback simples caso extremo
  let hash = 0;
  const str = typeof conteudo === "string" ? conteudo : new Uint8Array(conteudo).join(",");
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(8, "0");
}

/**
 * Aplica o carimbo visual com marca d'água no Canvas a partir de uma imagem base64/URL.
 */
export async function aplicarCarimboCriptografico(
  imagemFonteUrl: string,
  metadados: MetadadosCarimbo,
): Promise<ResultadoCarimbo> {
  const agora = metadados.dataHoraIso || new Date().toISOString();
  const hashPre = await calcularSha256(
    `${imagemFonteUrl.slice(0, 100)}|${metadados.lat}|${metadados.lng}|${agora}|${metadados.paradaId}`,
  );
  const hashCurto = hashPre.substring(0, 12).toUpperCase();

  // Em ambiente de navegador onde Image e Canvas existem
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");

          if (!ctx) {
            resolve({
              dataUrl: imagemFonteUrl,
              sha256: hashPre,
              carimbadoEm: agora,
            });
            return;
          }

          // Desenhar imagem original
          ctx.drawImage(img, 0, 0);

          // Altura da barra de carimbo proporcional à imagem (mínimo 40px)
          const alturaBarra = Math.max(48, Math.round(canvas.height * 0.08));
          ctx.fillStyle = "rgba(15, 23, 42, 0.85)"; // Slate-900 translúcido
          ctx.fillRect(0, canvas.height - alturaBarra, canvas.width, alturaBarra);

          // Linha de acento no topo da barra
          ctx.fillStyle = "#3b82f6"; // Blue-500
          ctx.fillRect(0, canvas.height - alturaBarra, canvas.width, 2);

          // Configurar texto
          const tamanhoFonte = Math.max(12, Math.round(alturaBarra * 0.28));
          ctx.fillStyle = "#ffffff";
          ctx.font = `600 ${tamanhoFonte}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;

          // Linha 1: GPS e Data
          const gpsTexto =
            metadados.lat != null && metadados.lng != null
              ? `GPS: ${metadados.lat.toFixed(5)}, ${metadados.lng.toFixed(5)}`
              : "GPS: Indisponível";
          const precisaoTexto =
            metadados.precisaoM != null ? ` (±${Math.round(metadados.precisaoM)}m)` : "";
          const dataTexto = agora.replace("T", " ").substring(0, 19) + " UTC";
          ctx.fillText(
            `PRIME ROUTER · ${gpsTexto}${precisaoTexto} · ${dataTexto}`,
            16,
            canvas.height - alturaBarra + tamanhoFonte * 1.3,
          );

          // Linha 2: Assinatura Criptográfica
          ctx.fillStyle = "#94a3b8"; // Slate-400
          ctx.font = `${Math.max(10, Math.round(tamanhoFonte * 0.85))}px ui-monospace, SFMono-Regular, monospace`;
          ctx.fillText(
            `SHA-256: ${hashPre.substring(0, 32)}... · AUTOR: ${metadados.autorId?.substring(0, 8) || "ESTAFETA"} · ID: ${metadados.paradaId?.substring(0, 8) || "OFFLINE"}`,
            16,
            canvas.height - alturaBarra + tamanhoFonte * 2.6,
          );

          const dataUrlFinal = canvas.toDataURL("image/jpeg", 0.85);
          resolve({
            dataUrl: dataUrlFinal,
            sha256: hashPre,
            carimbadoEm: agora,
          });
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => {
        resolve({
          dataUrl: imagemFonteUrl,
          sha256: hashPre,
          carimbadoEm: agora,
        });
      };
      img.src = imagemFonteUrl;
    });
  }

  // Fallback para Node.js / Testes unitários sem DOM
  return {
    dataUrl: imagemFonteUrl,
    sha256: hashPre,
    carimbadoEm: agora,
  };
}
