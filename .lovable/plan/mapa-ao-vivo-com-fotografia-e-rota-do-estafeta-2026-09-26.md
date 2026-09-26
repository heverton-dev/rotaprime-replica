# Mapa ao vivo com fotografia e rota do estafeta

## Resultado
- Mostrar cada estafeta no mapa através da respetiva fotografia de perfil, com nome/estado como alternativa quando não existir fotografia.
- Tornar o marcador do estafeta clicável.
- Abrir uma janela com a rota desse estafeta no dia atual: progresso, última localização e lista ordenada de paradas.
- Atualizar a posição, o progresso e o estado das paradas em tempo real enquanto a janela estiver aberta.

## Alterações
1. **Fotografia de perfil**
   - Acrescentar uma fotografia ao perfil do estafeta e armazenamento protegido para estes ficheiros.
   - Permitir ao gestor carregar/substituir a fotografia na página de estafetas.
   - Manter iniciais como alternativa quando ainda não existir fotografia.

2. **Marcadores no mapa**
   - Diferenciar paradas e estafetas no componente do mapa.
   - Renderizar os estafetas como marcadores circulares com fotografia, sem o balão padrão.
   - Expor o clique no marcador ao ecrã do mapa ao vivo.

3. **Detalhe da rota**
   - Ao clicar na fotografia, abrir uma janela com nome, fotografia, sinal mais recente, progresso e paradas da rota diária.
   - Mostrar cada parada por ordem, com morada e estado atual.
   - Atualizar automaticamente com as alterações de localização, rota e paradas.

4. **Validação**
   - Confirmar permissões de acesso às fotografias e aos dados do mapa.
   - Testar o mapa e a janela em computador e ecrã pequeno.
   - Verificar compilação e erros visíveis no navegador.

## Detalhes técnicos
- O perfil receberá uma referência para a fotografia; os ficheiros ficam num espaço próprio com leitura autenticada e escrita restrita ao próprio utilizador ou gestores.
- O mapa continuará a carregar apenas no navegador e usará um ícone Leaflet personalizado por estafeta.
- As subscrições em tempo real serão criadas uma vez e removidas quando o ecrã fechar, incluindo alterações nas rotas e paradas.
