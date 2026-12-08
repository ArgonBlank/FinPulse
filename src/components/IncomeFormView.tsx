import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Calendar, Check, FileText, Tag } from 'lucide-react';
import { INCOME_CATEGORIES } from '../constants/categories';
import type { IncomeCategory, NewTransactionInput } from '../types/finance';
import { getTodayISO, parseCurrencyInput } from '../utils/formatters';

interface IncomeFormViewProps {
  onAddIncome: (input: NewTransactionInput) => Promise<void>;
}

const QUICK_AMOUNTS = [150, 500, 1000, 2500];

export function IncomeFormView({ onAddIncome }: IncomeFormViewProps) {
  const [amountInput, setAmountInput] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [category, setCategory] = useState<IncomeCategory>('Salário');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedAmount = parseCurrencyInput(amountInput);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Informe um valor válido maior que zero.');
      return;
    }

    if (!description.trim()) {
      setError('Informe uma descrição para esta entrada.');
      return;
    }

    if (!date) {
      setError('Selecione a data da entrada.');
      return;
    }

    setSubmitting(true);
    try {
      await onAddIncome({
        type: 'income',
        amount: Math.round(parsedAmount * 100) / 100,
        description: description.trim(),
        date,
        category,
      });

      setAmountInput('');
      setDescription('');
      setDate(getTodayISO());
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          Registro Rápido
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-50 mt-0.5">
          Nova Entrada
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Registre salários, projetos, freelas e qualquer receita recebida.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5 sm:p-6 space-y-5">
        {/* Valor */}
        <div>
          <label
            htmlFor="income-amount"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2"
          >
            Valor recebido (R$)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-emerald-400">
              R$
            </span>
            <input
              id="income-amount"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="w-full rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 pl-12 pr-4 py-3.5 text-2xl font-bold text-zinc-50 placeholder:text-zinc-600 tabular-nums outline-none transition"
            />
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAmountInput(val.toFixed(2).replace('.', ','))}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-emerald-300 hover:border-emerald-500/40 tabular-nums transition"
              >
                + R$ {val.toLocaleString('pt-BR')}
              </button>
            ))}
          </div>
        </div>

        {/* Descrição */}
        <div>
          <label
            htmlFor="income-description"
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2"
          >
            <FileText className="h-3.5 w-3.5 text-emerald-400" />
            Descrição
          </label>
          <input
            id="income-description"
            type="text"
            placeholder="Ex: Salário mensal, Freela site institucional..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition"
          />
        </div>

        {/* Data */}
        <div>
          <label
            htmlFor="income-date"
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2"
          >
            <Calendar className="h-3.5 w-3.5 text-emerald-400" />
            Data
          </label>
          <input
            id="income-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 px-4 py-3 text-sm text-zinc-100 tabular-nums outline-none transition"
          />
        </div>

        {/* Categoria */}
        <div>
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5">
            <Tag className="h-3.5 w-3.5 text-emerald-400" />
            Categoria
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {INCOME_CATEGORIES.map((cat) => {
              const selected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border transition ${
                    selected
                      ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300 shadow-glow-emerald'
                      : 'bg-zinc-950/70 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" />}
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-60 text-zinc-950 font-bold text-sm py-3.5 shadow-glow-emerald transition active:scale-[0.99]"
        >
          <ArrowUpRight className="h-4 w-4" />
          {submitting ? 'Salvando...' : 'Salvar Entrada'}
        </button>
      </form>
    </div>
  );
}
