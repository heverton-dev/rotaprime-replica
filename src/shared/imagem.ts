/**
 * Utilitários de imagem partilhados: compressão no aparelho antes de guardar
 * (comprovativos, recibos de custos, fotografias de checklist e de perfil).
 */
export function comprimirImagem(
  ficheiro: File | Blob,
  opcoes: { maxLado?: number; qualidade?: number; quadrado?: boolean } = {},
): Promise<string> {
  const { maxLado = 1024, qualidade = 0.7, quadrado = false } = opcoes;
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    leitor.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Imagem inválida."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Imagem inválida."));
        if (quadrado) {
          const lado = Math.min(img.width, img.height);
          const tamanho = Math.min(maxLado, lado);
          canvas.width = tamanho;
          canvas.height = tamanho;
          ctx.drawImage(
            img,
            (img.width - lado) / 2,
            (img.height - lado) / 2,
            lado,
            lado,
            0,
            0,
            tamanho,
            tamanho,
          );
        } else {
          const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
          canvas.width = Math.round(img.width * escala);
          canvas.height = Math.round(img.height * escala);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
        resolve(canvas.toDataURL("image/jpeg", qualidade));
      };
      img.src = String(leitor.result);
    };
    leitor.readAsDataURL(ficheiro);
  });
}

/** Tamanho aproximado em KB de uma data URL. */
export function tamanhoKb(dataUrl: string) {
  return Math.round((dataUrl.length * 3) / 4 / 1024);
}

export function descarregarFicheiro(
  nome: string,
  conteudo: Blob | string,
  tipo = "text/plain;charset=utf-8",
) {
  const blob = typeof conteudo === "string" ? new Blob([conteudo], { type: tipo }) : conteudo;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
