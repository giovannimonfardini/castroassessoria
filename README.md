# CONSORA

Recriação local a partir do projeto [CONSORA no Framer](https://framer.com/projects/lT3RwttyVK4Enu8GX9j1), lido em 14/12/2026. O original permaneceu sem publicação.

## Execução

O projeto foi testado com Node 22.14. Na pasta do projeto, execute `npm run dev` e abra [localhost](http://localhost:3000). Para produção, execute `npm run build` e depois `npm start`. Em uma instalação nova, rode `npm ci` primeiro.

## Onde editar

- `src/content/site.ts` centraliza os tipos, as rotas e os dados. O conteúdo CMS está em `reference/contentManagement.json` e os controles das instâncias estão nos arquivos de seção.
- `src/components/sections` tem uma pasta por página e um JSON por seção, com as camadas desktop, tablet e celular nessa ordem. O catálogo é usado em Page.tsx.
- `src/content/pages.json` inclui o Main Layout, os componentes reutilizáveis e uma cópia das páginas de origem. As seções do catálogo têm prioridade.
- `src/components/ui/Layer.tsx` converte layouts, textos, referências e controles em HTML no servidor. `Controls.tsx` trata os comportamentos no navegador.
- `src/app/globals.css` contém tokens e estilos responsivos. A regeneração por `node scripts/prepare.cjs` substitui esse CSS e o arquivo pages.json usando as referências e scripts/base.css.
- `npm run images:download` baixa os arquivos faltantes e atualiza o mapa em src/content/images.json. As imagens já estão em public/images.
- `reference/index.json` relaciona os nomes aos IDs. Em reference, cada ID tem seu JSON original de consulta. Os estilos estão em presets.json e colors.json. As alterações de variantes em relação à principal estão em variants.json.

## Conferência

Abra [as comparações](screens/index.html) no navegador. O relatório usa uma página de exemplo para cada modelo dinâmico. As capturas de referência são do editor. Os recortes usam as coordenadas do site local com margem. Em caso de dúvida, confira a página inteira.

Depois do build, `npm test` inicia um servidor temporário na porta 3131 e executa o Playwright. Para uma instalação nova do navegador, use `npx playwright install chromium`.

## Limites

O CMS é uma cópia local. Não há sincronização automática. Formulários, newsletter e agendamento não enviam dados. O texto da marca permanece tipográfico. Os ícones SVG são equivalentes Phosphor. A fonte Inter variável com eixo óptico substitui Inter Display e a textura LED Dot usa monoespaçada. Os efeitos de entrada, rolagem, hover, ticker e transições são aproximações. A saída contém as três árvores responsivas e usa CSS para exibir a adequada.
