import type { ReactNode } from 'react';
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  LayoutDashboard,
  ReceiptText,
  Sparkles,
} from 'lucide-react';
import type { AppTab } from '../types/finance';
import { isGeminiConfigured } from '../services/geminiReceiptService';

interface LayoutProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  children: ReactNode;
}

interface NavItem {
  id: AppTab;
  label: string;
  mobileLabel: string;
  icon: typeof LayoutDashboard;
  accent: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    mobileLabel: 'Início',
    icon: LayoutDashboard,
    accent: 'text-cyan-400',
  },
  {
    id: 'income',
    label: 'Nova Entrada',
    mobileLabel: 'Entrada',
    icon: ArrowUpRight,
    accent: 'text-emerald-400',
  },
  {
    id: 'expense',
    label: 'Nova Saída + NF',
    mobileLabel: 'Saída',
    icon: ArrowDownLeft,
    accent: 'text-rose-400',
  },
  {
    id: 'statement',
    label: 'Extrato',
    mobileLabel: 'Extrato',
    icon: ReceiptText,
    accent: 'text-cyan-400',
  },
];

export function Layout({ activeTab, onChangeTab, children }: LayoutProps) {
  const geminiReady = isGeminiConfigured();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 relative overflow-x-hidden">
      {/* Brilhos ambientais sutis de fundo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[44rem] rounded-full bg-cyan-500/[0.06] blur-3xl" />
        <div className="absolute top-1/3 -right-40 h-80 w-80 rounded-full bg-emerald-500/[0.04] blur-3xl" />
      </div>

      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 z-30 bg-zinc-950/85 backdrop-blur-2xl border-r border-zinc-800/80">
        <div className="flex items-center gap-3 px-6 py-6 border-b border-zinc-800/70">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/15 border border-cyan-500/30 flex items-center justify-center shadow-glow">
            <Activity className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-zinc-50 leading-none">
              FinPulse
            </h1>
            <p className="text-[11px] font-medium text-zinc-400 mt-1">
              Controle Financeiro
            </p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  active
                    ? 'bg-zinc-900 text-zinc-50 border border-zinc-700/80 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/50 border border-transparent'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? item.accent : 'text-zinc-500'}`} />
                <span>{item.label}</span>
                {active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-800/70">
          <div className="rounded-xl bg-zinc-900/80 border border-zinc-800/80 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
              <Sparkles className={`h-3.5 w-3.5 ${geminiReady ? 'text-cyan-400' : 'text-amber-400'}`} />
              <span>Scanner IA (Gemini)</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
              {geminiReady
                ? 'Chave configurada. Leitura automática de notas fiscais ativa.'
                : 'Configure VITE_GEMINI_API_KEY no .env para ativar o leitor de notas.'}
            </p>
          </div>
        </div>
      </aside>

      {/* Cabeçalho Mobile */}
      <header className="lg:hidden sticky top-0 z-30 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/80 px-4 py-3">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-emerald-500/15 border border-cyan-500/30 flex items-center justify-center">
              <Activity className="h-4 w-4 text-cyan-400" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-zinc-50 block leading-none">
                FinPulse
              </span>
              <span className="text-[10px] text-zinc-400 block mt-0.5">
                Finanças Pessoais
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChangeTab('expense')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 active:scale-95 transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Escanear NF
          </button>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="relative z-10 lg:pl-64 pb-24 lg:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-8">
          {children}
        </div>
      </main>

      {/* Barra de Navegação Inferior Mobile */}
      <nav
        aria-label="Navegação móvel"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-zinc-950/90 backdrop-blur-2xl border-t border-zinc-800/90 safe-bottom"
      >
        <div className="grid grid-cols-4 max-w-lg mx-auto px-2 pt-1.5 pb-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-all ${
                  active ? 'text-zinc-50' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <div
                  className={`p-1.5 rounded-lg transition-all ${
                    active ? 'bg-zinc-800/90 border border-zinc-700/80' : ''
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? item.accent : 'text-zinc-500'}`} />
                </div>
                <span className="text-[11px] font-medium leading-none">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
