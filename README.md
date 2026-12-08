# FinPulse — Controle Financeiro Pessoal

Aplicação web moderna e responsiva (Mobile-First) de controle financeiro pessoal em tema fintech dark mode, construída com React, Vite, TypeScript, Tailwind CSS, Lucide React e Recharts.

## Funcionalidades

- **Dashboard interativo**: saldo atual, entradas e saídas do mês, filtro por mês/ano, gráfico comparativo (Barras/Área) dos últimos 6 meses e gráfico Donut por categoria.
- **Registro rápido de entradas e saídas**: formulários otimizados para uso diário no celular e no desktop.
- **Leitor de Nota Fiscal com IA (Gemini)**: captura direta pela câmera traseira ou upload da galeria com extração automática de valor, estabelecimento, data e categoria sugerida.
- **Extrato completo**: busca, filtros por tipo e período, edição e exclusão de lançamentos.
- **PWA**: instalável na tela inicial do celular.
- **Camada de serviço desacoplada**: persistência inicial em `localStorage` (`src/services/financeService.ts`) estruturada para futura migração para Supabase.

## Desenvolvimento local

```bash
npm install
npm run dev
```

Para ativar o leitor de notas fiscais com Gemini localmente, copie `.env.example` para `.env` e informe `VITE_GEMINI_API_KEY`.
