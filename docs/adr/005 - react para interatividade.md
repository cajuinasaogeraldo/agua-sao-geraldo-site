# ADR-005 — React para interatividade (client-only)

**Status:** Accepted  
**Data:** 2025-12-18  
**Atualizado:** 2025-12-23

## Contexto

Uso indiscriminado de React aumenta bundle e complexidade sem benefício em páginas estáticas. Além disso, hidratação (SSR + client) adiciona complexidade desnecessária quando widgets são puramente interativos.

## Decisão

React é usado exclusivamente para widgets interativos isolados (ex: formulários, calculadoras, dashboards).

Conteúdo visível deve estar no HTML gerado no build sempre que possível. A diretiva é escolhida pela urgência e visibilidade da interação:

1. **`client:load`**: widget visível na chegada e que precisa responder logo (ex.: banner principal).
2. **`client:visible`**: carrosséis e widgets abaixo da dobra, com `rootMargin` para antecipar a inicialização.
3. **`client:only="react"`**: widgets que dependem de APIs do navegador ou não têm conteúdo útil no HTML (ex.: formulários, toast, mapa, widget flutuante).
4. `client:idle` apenas para interações secundárias que precisam iniciar mesmo sem aparecer.
5. Componentes com SSR **não podem acessar `window`/`document` durante a renderização**; usar efeitos, eventos ou CSS.
6. Layout anterior à hidratação deve ser equivalente ao final (sem salto).

### Rationale

- Banner e carrosséis têm conteúdo visível; renderizá-lo no build melhora o LCP e evita saltos de layout.
- `client:visible` evita competir por CPU durante a carga inicial.
- `client:only` segue válido onde SSR não agrega valor.

## Alternativas Consideradas

- **React em toda a UI:** Rejeitado por custo desnecessário de bundle e complexidade.
- **Outras libs reativas (Vue, Svelte):** Rejeitado por fragmentar a stack e aumentar dependências.
- **`client:only` em tudo:** Rejeitado para conteúdo visível (banner, carrosséis): atrasa a exibição e causa saltos de layout.

## Consequências

### Positivas

- A maior parte do site permanece estática e leve.
- Widgets têm fronteiras claras e renderização explícita (apenas client-side).
- Conteúdo principal disponível sem JS.

### Negativas

- Componentes com SSR exigem cuidado com APIs do navegador.
- Widgets `client:only` aparecem após carregamento do JS.

### Sinais de Violação

- `client:only` em conteúdo visível que poderia vir no HTML.
- Acesso a `window`/`document` na renderização de componente com SSR.
- Layout que muda quando o componente hidrata.
- Lógica complexa fora de widgets é sinal de design incorreto.
- Time precisa entender quando usar React vs. Astro puro.
