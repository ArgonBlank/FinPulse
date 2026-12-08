import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Database,
  Pencil,
  ReceiptText,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { MonthFilter, Transaction, UpdateTransactionInput } from '../types/finance';
import { formatCurrency, formatDateBR, getYearMonthFromISO } from '../utils/formatters';
import { EditTransactionModal } from './EditTransactionModal';
import { MonthPicker } from './MonthPicker';

interface StatementViewProps {
  transactions: Transaction[];
  monthFilter: MonthFilter;
  onChangeMonth: (next: MonthFilter) => void;
  onUpdate: (id: string, input: UpdateTransactionInput) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onClearAll: () => Promise<void>;
  onRestoreDemo: () => Promise<void>;
}

type TypeFilter = 'all' | 'income' | 'expense';

export function StatementView({
  transactions,
  monthFilter,
  onChangeMonth,
  onUpdate,
  onDelete,
  onClearAll,
  onRestoreDemo,
}: StatementViewProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [onlySelectedMonth, setOnlySelectedMonth] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;

      if (onlySelectedMonth) {
        const ym = getYearMonthFromISO(tx.date);
        if (!ym || ym.year !== monthFilter.year || ym.month !== monthFilter.month) {
          return false;
        }
      }

      if (query) {
        const haystack = [tx.description, tx.category, tx.paymentMethod ?? '', formatDateBR(tx.date)]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [transactions, search, typeFilter, onlySelectedMonth, monthFilter]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') income += tx.amount;
      else expense += tx.amount;
    }
    return { income, expense, net: income - expense };
  }, [filtered]);

  const handleConfirmDelete = async (id: string) => {
    await onDelete(id);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Histórico Completo
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-50 mt-0.5">
            Extrato
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Consulte, filtre, edite ou exclua qualquer entrada e saída registrada.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlySelectedMonth((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              onlySelectedMonth
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                : 'bg-zinc-900/90 border-zinc-800 text-zinc-300 hover:border-zinc-700'
            }`}
          >
            {onlySelectedMonth ? 'Filtrando por mês' : 'Todos os períodos'}
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="glass-card rounded-2xl p-4 space-y-3.5">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Busca */}
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por descrição, estabelecimento, categoria..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-cyan-500/60 pl-10 pr-9 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Limpar busca"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filtro por tipo */}
          <div className="inline-flex rounded-xl bg-zinc-950/90 border border-zinc-800 p-1 shrink-0">
            {(
              [
                { id: 'all', label: 'Todas' },
                { id: 'income', label: 'Entradas' },
                { id: 'expense', label: 'Saídas' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTypeFilter(opt.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex-1 sm:flex-none ${
                  typeFilter === opt.id
                    ? opt.id === 'income'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : opt.id === 'expense'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-zinc-800 text-cyan-300'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {onlySelectedMonth && (
          <div className="pt-1">
            <MonthPicker value={monthFilter} onChange={onChangeMonth} />
          </div>
        )}

        {/* Resumo do filtro */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800/70 text-xs">
          <div className="rounded-xl bg-zinc-950/70 border border-zinc-800/70 px-3 py-2">
            <span className="text-zinc-400 block">Entradas</span>
            <span className="font-bold text-emerald-400 tabular-nums mt-0.5 block">
              {formatCurrency(summary.income)}
            </span>
          </div>
          <div className="rounded-xl bg-zinc-950/70 border border-zinc-800/70 px-3 py-2">
            <span className="text-zinc-400 block">Saídas</span>
            <span className="font-bold text-rose-400 tabular-nums mt-0.5 block">
              {formatCurrency(summary.expense)}
            </span>
          </div>
          <div className="rounded-xl bg-zinc-950/70 border border-zinc-800/70 px-3 py-2">
            <span className="text-zinc-400 block">Resultado</span>
            <span
              className={`font-bold tabular-nums mt-0.5 block ${
                summary.net >= 0 ? 'text-cyan-300' : 'text-rose-400'
              }`}
            >
              {summary.net >= 0 ? '+' : ''}
              {formatCurrency(summary.net)}
            </span>
          </div>
        </div>
      </div>

      {/* Lista Unificada */}
      <section className="glass-card rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
          <span className="font-semibold text-zinc-300 tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'lançamento' : 'lançamentos'}
          </span>
          <span>Mais recentes primeiro</span>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="h-12 w-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto mb-3">
              <ReceiptText className="h-5 w-5 text-zinc-500" />
            </div>
            <p className="text-sm font-semibold text-zinc-200">
              Nenhum lançamento encontrado
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Tente ajustar os filtros ou adicione uma nova entrada ou saída.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/70">
            {filtered.map((tx) => {
              const isIncome = tx.type === 'income';
              const isConfirming = confirmDeleteId === tx.id;

              return (
                <div
                  key={tx.id}
                  className="px-4 sm:px-5 py-3.5 hover:bg-zinc-900/60 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        isIncome
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownLeft className="h-4 w-4" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-zinc-100 truncate">
                        {tx.description}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
                        <span className="px-2 py-0.5 rounded-md bg-zinc-800/80 text-zinc-300 font-medium">
                          {tx.category}
                        </span>
                        {tx.paymentMethod && (
                          <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 font-medium">
                            {tx.paymentMethod}
                          </span>
                        )}
                        <span className="tabular-nums text-zinc-400">
                          {formatDateBR(tx.date)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pl-13 sm:pl-0">
                    <span
                      className={`text-sm sm:text-base font-bold tabular-nums ${
                        isIncome ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isIncome ? '+' : '-'} {formatCurrency(tx.amount)}
                    </span>

                    <div className="flex items-center gap-1">
                      {isConfirming ? (
                        <div className="inline-flex items-center gap-1 bg-rose-500/10 border border-rose-500/30 rounded-lg p-1">
                          <button
                            type="button"
                            onClick={() => void handleConfirmDelete(tx.id)}
                            className="px-2 py-1 rounded-md text-[11px] font-bold bg-rose-500 text-white hover:bg-rose-400 transition"
                          >
                            Excluir
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded-md text-[11px] font-medium text-zinc-300 hover:text-zinc-100"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setEditingTx(tx)}
                            aria-label={`Editar ${tx.description}`}
                            className="p-2 rounded-lg text-zinc-400 hover:text-cyan-300 hover:bg-cyan-500/10 transition"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(tx.id)}
                            aria-label={`Excluir ${tx.description}`}
                            className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Gerenciamento de dados locais */}
      <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-zinc-400">
          <Database className="h-4 w-4 text-cyan-400 shrink-0" />
          <span>
            Armazenamento local ativo (<code className="text-zinc-300">localStorage</code>), pronto para migração ao Supabase.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {transactions.length === 0 ? (
            <button
              type="button"
              onClick={() => void onRestoreDemo()}
              className="px-3 py-1.5 rounded-lg font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25 transition"
            >
              Carregar dados de exemplo
            </button>
          ) : confirmClearAll ? (
            <div className="inline-flex items-center gap-1.5">
              <span className="text-rose-300 font-medium">Limpar tudo?</span>
              <button
                type="button"
                onClick={async () => {
                  await onClearAll();
                  setConfirmClearAll(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-500 text-white font-bold hover:bg-rose-400 transition"
              >
                Confirmar
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300 hover:text-zinc-100"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="px-3 py-1.5 rounded-lg font-medium text-zinc-400 hover:text-rose-300 hover:bg-rose-500/10 border border-zinc-800 transition"
            >
              Zerar dados locais
            </button>
          )}
        </div>
      </div>

      {/* Modal de Edição */}
      {editingTx && (
        <EditTransactionModal
          transaction={editingTx}
          onClose={() => setEditingTx(null)}
          onSave={onUpdate}
        />
      )}
    </div>
  );
}
