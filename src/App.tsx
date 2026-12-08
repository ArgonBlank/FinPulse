import { useCallback, useEffect, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { ExpenseFormView } from './components/ExpenseFormView';
import { IncomeFormView } from './components/IncomeFormView';
import { Layout } from './components/Layout';
import { StatementView } from './components/StatementView';
import { Toast, type ToastMessage } from './components/Toast';
import { useTransactions } from './hooks/useTransactions';
import type {
  AppTab,
  MonthFilter,
  NewTransactionInput,
  UpdateTransactionInput,
} from './types/finance';
import { getYearMonthFromISO } from './utils/formatters';

export default function App() {
  const now = new Date();
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [monthFilter, setMonthFilter] = useState<MonthFilter>({
    year: now.getFullYear(),
    month: now.getMonth(),
  });
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const {
    transactions,
    loading,
    addTransaction,
    editTransaction,
    removeTransaction,
    clearAllTransactions,
    restoreDemoData,
  } = useTransactions();

  const showToast = useCallback((type: ToastMessage['type'], text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleAddIncome = async (input: NewTransactionInput) => {
    await addTransaction(input);
    const ym = getYearMonthFromISO(input.date);
    if (ym) setMonthFilter(ym);
    showToast('success', 'Entrada registrada com sucesso!');
  };

  const handleAddExpense = async (input: NewTransactionInput) => {
    await addTransaction(input);
    const ym = getYearMonthFromISO(input.date);
    if (ym) setMonthFilter(ym);
    showToast('success', 'Saída registrada com sucesso!');
  };

  const handleUpdate = async (id: string, input: UpdateTransactionInput) => {
    await editTransaction(id, input);
    showToast('info', 'Lançamento atualizado.');
  };

  const handleDelete = async (id: string) => {
    await removeTransaction(id);
    showToast('info', 'Lançamento excluído.');
  };

  const handleClearAll = async () => {
    await clearAllTransactions();
    showToast('info', 'Todos os lançamentos locais foram removidos.');
  };

  const handleRestoreDemo = async () => {
    await restoreDemoData();
    showToast('success', 'Dados de exemplo carregados.');
  };

  return (
    <Layout activeTab={activeTab} onChangeTab={setActiveTab}>
      <Toast toast={toast} onClose={() => setToast(null)} />

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="h-8 w-8 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
        </div>
      ) : (
        <>
          {activeTab === 'dashboard' && (
            <DashboardView
              transactions={transactions}
              monthFilter={monthFilter}
              onChangeMonth={setMonthFilter}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'income' && <IncomeFormView onAddIncome={handleAddIncome} />}

          {activeTab === 'expense' && <ExpenseFormView onAddExpense={handleAddExpense} />}

          {activeTab === 'statement' && (
            <StatementView
              transactions={transactions}
              monthFilter={monthFilter}
              onChangeMonth={setMonthFilter}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              onClearAll={handleClearAll}
              onRestoreDemo={handleRestoreDemo}
            />
          )}
        </>
      )}
    </Layout>
  );
}
