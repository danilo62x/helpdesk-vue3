# Help Desk / Vue 3

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

App de suporte/atendimento por tickets em Vue 3 + Tailwind: portal do cliente (base de conhecimento, abrir e acompanhar chamado) e área do agente com dashboard (SLA, CSAT), fila de tickets com filtros e ações em massa, detalhe do ticket (thread, macros, atribuição), gestão de KB e agentes. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Fila de tickets com filtros, busca e ações em massa
- Detalhe do ticket: thread, macros, atribuição e SLA
- Portal do cliente + base de conhecimento (artigos)
- Dashboard com SLA, CSAT e gráficos por canal/categoria
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Central de ajuda: Busca na KB e categorias
- Fila de tickets: Filtros, SLA e ações em massa
- Ticket: Thread, macros e atribuição
- Dashboard: SLA, CSAT e gráficos

## Stack

- Vue 3
- TypeScript
- Vite 6
- Tailwind CSS v4
- Pinia
- Vue Router 4
- ApexCharts
- VeeValidate

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `agente@suporte.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/
├── assets/  styles
├── components/  app, hd, layout, ui
├── composables/
├── data/
├── i18n/  locales
├── lib/
├── router/
├── stores/
├── views/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/helpdesk-react
- Angular 19: https://github.com/danilo62x/helpdesk-angular
- Laravel 11: https://github.com/danilo62x/helpdesk-laravel
- HTML estático: https://github.com/danilo62x/helpdesk-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
