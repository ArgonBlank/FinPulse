import { useCallback, useEffect, useState } from 'react';
import { financeService } from '../services/financeService';
import type {
  NewTransactionInput,
  Transaction,
  UpdateTransactionInput,
} from '../types/finance';

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const list = await financeService.listTransactions();
      setTransactions(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const addTransaction = useCallback(async (input: NewTransactionInput) => {
    const created = await financeService.createTransaction(input);
    const updatedList = await financeService.listTransactions();
    setTransactions(updatedList);
    return created;
  }, []);

  const editTransaction = useCallback(async (id: string, input: UpdateTransactionInput) => {
    const updated = await financeService.updateTransaction(id, input);
    const updatedList = await financeService.listTransactions();
    setTransactions(updatedList);
    return updated;
  }, []);

  const removeTransaction = useCallback(async (id: string) => {
    await financeService.deleteTransaction(id);
    setTransactions((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearAllTransactions = useCallback(async () => {
    await financeService.clearAll();
    setTransactions([]);
  }, []);

  const restoreDemoData = useCallback(async () => {
    const seeded = await financeService.seedDemoData();
    setTransactions(seeded);
  }, []);

  return {
    transactions,
    loading,
    reload,
    addTransaction,
    editTransaction,
    removeTransaction,
    clearAllTransactions,
    restoreDemoData,
  };
}
