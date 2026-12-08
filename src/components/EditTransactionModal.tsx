import { useState, type FormEvent } from 'react';
import { Check, Save, X } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../constants/categories';
import type {
  ExpenseCategory,
  IncomeCategory,
  PaymentMethod,
  Transaction,
  TransactionCategory,
  TransactionType,
  UpdateTransactionInput,
} from '../types/finance';
import { formatNumberForInput, parseCurrencyInput } from '../utils/formatters';

interface EditTransactionModalProps {
  transaction: Transaction;
  onClose: () => void;
  onSave: (id: string, input: UpdateTransactionInput) => Promise<void>;
}

export function EditTransactionModal({
  transaction,
  onClose,
  onSave,
}: EditTransactionModalProps) {
  const [type, setType] = useState<TransactionType>(transaction.type);
  const [amountInput, setAmountInput] = useState(formatNumberForInput(transaction.amount));
  const [description, setDescription] = useState(transaction.description);
  const [date, setDate] = useState(transaction.date);
  const [category, setCategory] = useState<TransactionCategory>(transaction.category);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    transaction.paymentMethod ?? 'Pix'
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleChangeType = (nextType: TransactionType) => {
    setType(nextType);
    if (nextType === 'income' && !INCOME_CATEGORIES.includes(category as IncomeCategory)) {
      setCategory('Salário');
    } else if (
      nextType === 'expense' &&
      !EXPENSE_CATEGORIES.includes(category as ExpenseCategory)
    ) {
      setCategory('Alimentação');
    }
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
      setError('A descrição não pode ficar vazia.');
      return;
    }

    if (!date) {
      setError('Selecione uma data válida.');
      return;
    }

    setSaving(true);
    try {
      await onSave(transaction.id, {
        type,
        amount: Math.round(parsedAmount * 100) / 100,
        description: description.trim(),
        date,
        category,
        paymentMethod: type === 'expense' ? paymentMethod : undefined,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-tx-title"
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl glass-panel p-5 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-zinc-800/80">
          <h3 id="edit-tx-title" className="text-lg font-bold text-zinc-100">
            Editar Lançamento
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Tipo */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleChangeType('income')}
              className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                type === 'income'
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                  : 'bg-zinc-950/70 border-zinc-800 text-zinc-400'
              }`}
            >
              Entrada
            </button>
            <button
              type="button"
              onClick={() => handleChangeType('expense')}
              className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                type === 'expense'
                  ? 'bg-rose-500/15 border-rose-400/50 text-rose-300'
                  : 'bg-zinc-950/70 border-zinc-800 text-zinc-400'
              }`}
            >
              Saída
            </button>
          </div>

          {/* Valor */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Valor (R$)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="w-full rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-cyan-500/70 px-4 py-3 text-xl font-bold text-zinc-50 tabular-nums outline-none transition"
            />
          </div>

          {/* Descrição */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Descrição
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-cyan-500/70 px-4 py-2.5 text-sm text-zinc-100 outline-none transition"
            />
          </div>

          {/* Data */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Data
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-cyan-500/70 px-4 py-2.5 text-sm text-zinc-100 tabular-nums outline-none transition"
            />
          </div>

          {/* Categoria */}
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
              Categoria
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categories.map((cat) => {
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold border transition ${
                      selected
                        ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300'
                        : 'bg-zinc-950/70 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3" />}
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Forma de pagamento para Saídas */}
          {type === 'expense' && (
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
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
                      className={`py-2 rounded-xl text-xs font-semibold border transition ${
                        selected
                          ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300'
                          : 'bg-zinc-950/70 border-zinc-800 text-zinc-400'
                      }`}
                    >
                      {method}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {error && (
            <p className="text-xs font-medium text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl text-sm font-semibold bg-zinc-900 border border-zinc-700 text-zinc-300 hover:bg-zinc-800 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-zinc-950 shadow-glow transition"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
