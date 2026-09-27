import { useEffect, useState } from "react";

/**
 * Número que muda sempre que a classe `dark`/`light` da raiz muda.
 * Use-o como dependência para redesenhar gráficos que leem tokens em tempo de execução.
 */
export function useVersaoTema(): number {
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    const raiz = document.documentElement;
    let escuro = raiz.classList.contains("dark");
    const observador = new MutationObserver(() => {
      const agora = raiz.classList.contains("dark");
      if (agora !== escuro) {
        escuro = agora;
        setVersao((v) => v + 1);
      }
    });
    observador.observe(raiz, { attributes: true, attributeFilter: ["class"] });
    return () => observador.disconnect();
  }, []);

  return versao;
}
