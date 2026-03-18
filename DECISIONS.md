# Decisões Técnicas

> Preencha cada seção respeitando o limite de linhas. Respostas genéricas serão penalizadas.
> Queremos opinião, não hedge.

## 1. Boundary Server/Client (máx 3 linhas)

<!-- Por que a boundary server/client está onde você colocou? O que é servidor e o que é cliente, e por quê? -->

Server: Páginas (listagem/detalhe) e dados puros (Título, Descrição, Preço) para SEO e renderização rápida sem waterfalls.
Client: Componentes interativos (Filtros, Galeria, Calculadora) que exigem estado imediato, animações e sincronização com browser APIs (URL).

## 2. Próximos passos de performance RN (máx 5 linhas)

<!-- Se este app tivesse 10.000 itens com imagens, vídeos inline e seções colapsáveis, quais seriam suas 3 primeiras ações para garantir 60fps? NÃO repita o que já fez (memo, selector, Reanimated). Queremos o PRÓXIMO nível. -->

## 2. Análise de Performance RN

### Técnicas utilizadas:
- **PropertyListItem.tsx**: `React.memo` e `useCallback` para evitar re-renders se as props não mudarem. Essencial em listas longas.
- **propertyStore.ts**: Cache manual no seletor `selectPropertyList`. Evita re-mapear 10k itens se o estado mudar por outros motivos.
- **AnimatedHeader.tsx**: `reanimated` para rodar a interpolação na **UI Thread**, mantendo 60fps mesmo com a JS Thread ocupada.

### Impacto da remoção de Memo/Cache:
O teste `render-count.test.tsx` detectaria que **todos os 5 itens re-renderizam** (counts de 1 para 2) ao atualizar apenas um. Sem o cache, o seletor gera um novo array; sem o memo, o React re-processa cada item da lista desnecessariamente.

### Próximos passos:
1. **FlashList (Shopify)**: Recicla as "células" da lista de forma muito mais rápida que o FlatList padrão.
2. **Seletores Granulares**: Passar só o `id` para o item. Assim o item "se vira" para buscar seus dados e só ele brilha quando muda.
3. **FastImage**: Carregamento e cache de imagens fora da thread principal para não travar o scroll.

## 3. Trade-off do Sync (máx 5 linhas)

A fraqueza é que se dois corretores offline adicionarem notas ao mesmo imóvel, quando sincronizarem, o último apaga a nota do primeiro (já que o LOCAL substitui o array todo). Com mais tempo, eu faria o app salvar as ações separadamente ("adicionou nota X", "adicionou nota Y") e juntar as duas ao sincronizar (como um histórico de eventos).

## 4. O bug mais difícil (máx 3 linhas)

O bug que mais demorei para resolver foi fazer os testes do hook `useOfflineQueue` funcionarem no Vitest. Porque: O ambiente de testes do React Native dava erro de "Invalid Hook Call" ao testar o hook puro, a saída foi criar um componente falso ('dummy') só para rodar o hook dentro dos testes.

## 5. O que eu NÃO mexeria em produção (máx 3 linhas)

Se este fosse um app real, o arquivo que eu NÃO refatoraria agora é a `lib/api.ts`. Porque mudar todas as chamadas "na mão" agora pode quebrar o app todo. Em um projeto real, compensa mais esperar o backend ficar pronto e gerar esse arquivo ou um SDK de forma automática com alguma ferramenta tipo Swagger.
