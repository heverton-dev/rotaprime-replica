import { createContext, useContext } from "react";

/**
 * Verdadeiro dentro do `MobileShell` (app do estafeta). Os componentes partilhados
 * leem-no para adotar o padrão móvel sem cada página ter de o pedir.
 */
export const ContextoMovel = createContext(false);

export function useContextoMovel() {
  return useContext(ContextoMovel);
}
