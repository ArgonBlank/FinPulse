import { useState, type FormEvent } from 'react';
import {
  ArrowDownLeft,
  Calendar,
  Check,
  CreditCard,
  Sparkles,
  Store,
  Tag,
} from 'lucide-react';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../constants/categories';
import type {
  ExpenseCategory,
  NewTransactionInput,
  PaymentMethod,
  ReceiptExtractionResult,
} from '../types/finance';
import {
  formatNumberForInput,
  getTodayISO,
  parseCurrencyInput,
} from '../utils/formatters';
import { ReceiptScanner } from './ReceiptScanner';

interface ExpenseFormViewProps {
  onAddExpense: (input: NewTransactionInput) => Promise<void>;
}

export function ExpenseFormView({ onAddExpense }: ExpenseFormViewProps) {
  const [amountInput, setAmountInput] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [category, setCategory] = useState<ExpenseCategory>('Alimentação');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Pix');
  const [aiPrefilled, setAiPrefilled] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleReceiptExtracted = (result: ReceiptExtractionResult) => {
    if (result.valor_total !== null) {
      setAmountInput(formatNumberForInput(result.valor_total));
    }
    if (result.estabelecimento) {
      setDescription(result.estabelecimento);
    }
    if (result.data) {
      setDate(result.data);
    }
    if (result.categoria_sugerida) {
      setCategory(result.categoria_sugerida);
    }
    setAiPrefilled(true);
    setError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedAmount = parseCurrencyInput(amountInput);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Informe um valor válido maior que zero.');
      return;
    }

    if (!description.trim()) {
      setError('Informe a descrição ou o estabelecimento da saída.');
      return;
    }

    if (!date) {
      setError('Selecione a data do pagamento.');
      return;
    }

    setSubmitting(true);
    try {
      await onAddExpense({
        type: 'expense',
        amount: Math.round(parsedAmount * 100) / 100,
        description: description.trim(),
        date,
        category,
        paymentMethod,
      });

      setAmountInput('');
      setDescription('');
      setDate(getTodayISO());
      setAiPrefilled(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-400">
          Registro de Despesa
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-50 mt-0.5">
          Nova Saída
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Escaneie a nota fiscal com a câmera ou preencha rapidamente de forma manual.
        </p>
      </div>

      {/* Área de Scanner de Nota Fiscal */}
      <ReceiptScanner onExtracted={handleReceiptExtracted} />

      {/* Formulário de Saída */}
      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5 sm:p-6 space-y-5">
        {aiPrefilled && (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-cyan-500/10 border border-cyan-500/25 px-3.5 py-2.5 text-xs text-cyan-200">
            <span className="flex items-center gap-2 font-medium">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              Campos preenchidos pela IA — revise os valores e clique em Salvar.
            </span>
          </div>
        )}

        {/* Valor */}
        <div>
          <label
            htmlFor="expense-amount"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2"
          >
            Valor gasto (R$)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-rose-400">
              R$
            </span>
            <input
              id="expense-amount"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="w-full rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-rose-500/70 focus:ring-2 focus:ring-rose-500/20 pl-12 pr-4 py-3.5 text-2xl font-bold text-zinc-50 placeholder:text-zinc-600 tabular-nums outline-none transition"
            />
          </div>
        </div>

        {/* Descrição / Estabelecimento */}
        <div>
          <label
            htmlFor="expense-description"
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2"
          >
            <Store className="h-3.5 w-3.5 text-rose-400" />
            Descrição / Estabelecimento
          </label>
          <input
            id="expense-description"
            type="text"
            placeholder="Ex: Supermercado, Restaurante, Posto Shell..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-rose-500/70 focus:ring-2 focus:ring-rose-500/20 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition"
          />
        </div>

        {/* Data */}
        <div>
          <label
            htmlFor="expense-date"
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2"
          >
            <Calendar className="h-3.5 w-3.5 text-rose-400" />
            Data
          </label>
          <input
            id="expense-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-rose-500/70 focus:ring-2 focus:ring-rose-500/20 px-4 py-3 text-sm text-zinc-100 tabular-nums outline-none transition"
          />
        </div>

        {/* Categoria */}
        <div>
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5">
            <Tag className="h-3.5 w-3.5 text-rose-400" />
            Categoria
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {EXPENSE_CATEGORIES.map((cat) => {
              const selected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border transition ${
                    selected
                      ? 'bg-rose-500/15 border-rose-400/50 text-rose-300 shadow-glow-rose'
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

        {/* Forma de Pagamento */}
        <div>
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5">
            <CreditCard className="h-3.5 w-3.5 text-cyan-400" />
            Forma de Pagamento
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PAYMENT_METHODS.map((method) => {
              const selected = paymentMethod === method;
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border transition ${
                    selected
                      ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300 shadow-glow'
                      : 'bg-zinc-950/70 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" />}
                  {method}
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
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 disabled:opacity-60 text-white font-bold text-sm py-3.5 shadow-glow-rose transition active:scale-[0.99]"
        >
          <ArrowDownLeft className="h-4 w-4" />
          {submitting ? 'Salvando...' : 'Salvar Saída'}
        </button>
      </form>
    </div>
  );
}
