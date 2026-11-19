

'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { useAuth } from './use-auth';
import { getIncomeTransactions, getExpenseTransactions, getSavingsGoals, getLoans, getPurchases } from '@/lib/firebase/firestore';
import type { Transaction, SavingsGoal, Loan, Purchase, ContributionResult } from '@/lib/types';
import { getCurrencySymbol } from '@/lib/currencies';

interface DataCacheContextType {
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  loans: Loan[];
  purchases: Purchase[];
  currencySymbol: string;
  loading: boolean;
  error: Error | null;
  refreshData: () => Promise<void>;
  addLocalTransaction: (transaction: Transaction) => void;
  updateLocalTransaction: (transaction: Transaction) => void;
  deleteLocalTransaction: (transactionId: string) => void;
  addLocalSavingsGoal: (goal: SavingsGoal) => void;
  updateLocalSavingsGoal: (goal: SavingsGoal) => void;
  deleteLocalSavingsGoal: (goalId: string) => void;
  addLocalLoan: (loan: Loan) => void;
  updateLocalLoan: (loan: Loan) => void;
  deleteLocalLoan: (loanId: string) => void;
  addLocalPurchase: (purchase: Purchase) => void;
  updateLocalPurchase: (purchase: Purchase) => void;
  deleteLocalPurchase: (purchaseId: string) => void;
  processContribution: (contribution: ContributionResult) => void;
}

const DataCacheContext = createContext<DataCacheContextType>({
  transactions: [],
  savingsGoals: [],
  loans: [],
  purchases: [],
  currencySymbol: '$',
  loading: true,
  error: null,
  refreshData: async () => {},
  addLocalTransaction: () => {},
  updateLocalTransaction: () => {},
  deleteLocalTransaction: () => {},
  addLocalSavingsGoal: () => {},
  updateLocalSavingsGoal: () => {},
  deleteLocalSavingsGoal: () => {},
  addLocalLoan: () => {},
  updateLocalLoan: () => {},
  deleteLocalLoan: () => {},
  addLocalPurchase: () => {},
  updateLocalPurchase: () => {},
  deleteLocalPurchase: () => {},
  processContribution: () => {},
});

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const { user, profile } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [currencySymbol, setCurrencySymbol] = useState('$');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (profile?.currency) {
      setCurrencySymbol(getCurrencySymbol(profile.currency));
    }
  }, [profile]);

  const fetchData = useCallback(async () => {
    if (user) {
      setLoading(true);
      setError(null);
      try {
        const [incomeData, expenseData, savingsGoalsData, loansData, purchasesData] = await Promise.all([
          getIncomeTransactions(user.uid),
          getExpenseTransactions(user.uid),
          getSavingsGoals(user.uid),
          getLoans(user.uid),
          getPurchases(user.uid),
        ]);
        const allTransactions = [...incomeData, ...expenseData].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setTransactions(allTransactions);
        setSavingsGoals(savingsGoalsData);
        setLoans(loansData);
        setPurchases(purchasesData);
      } catch (err: any) {
        setError(err);
        console.error("Failed to fetch data:", err);
      } finally {
        setLoading(false);
      }
    } else {
      // Clear data if no user is logged in
      setTransactions([]);
      setSavingsGoals([]);
      setLoans([]);
      setPurchases([]);
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Functions to optimistically update local state
  const addLocalTransaction = (transaction: Transaction) => setTransactions(prev => [transaction, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  const updateLocalTransaction = (updatedTransaction: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updatedTransaction.id ? updatedTransaction : t));
  };
  const deleteLocalTransaction = (transactionId: string) => {
    setTransactions(prev => prev.filter(t => t.id !== transactionId));
  }

  const addLocalSavingsGoal = (goal: SavingsGoal) => setSavingsGoals(prev => [goal, ...prev]);
  const updateLocalSavingsGoal = (updatedGoal: SavingsGoal) => {
    setSavingsGoals(prev => prev.map(g => g.id === updatedGoal.id ? updatedGoal : g));
  };
  const deleteLocalSavingsGoal = (goalId: string) => {
    setSavingsGoals(prev => prev.filter(g => g.id !== goalId));
  }
  
  const addLocalLoan = (loan: Loan) => setLoans(prev => [loan, ...prev].sort((a,b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()));
  const updateLocalLoan = (updatedLoan: Loan) => {
    setLoans(prev => prev.map(l => l.id === updatedLoan.id ? updatedLoan : l));
  }
  const deleteLocalLoan = (loanId: string) => {
    setLoans(prev => prev.filter(l => l.id !== loanId));
  }

  const addLocalPurchase = (purchase: Purchase) => setPurchases(prev => [purchase, ...prev].sort((a,b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()));
  const updateLocalPurchase = (updatedPurchase: Purchase) => {
    setPurchases(prev => prev.map(p => p.id === updatedPurchase.id ? updatedPurchase : p));
  }
  const deleteLocalPurchase = (purchaseId: string) => {
    setPurchases(prev => prev.filter(p => p.id !== purchaseId));
  }

  const processContribution = (contribution: ContributionResult) => {
    updateLocalSavingsGoal(contribution.updatedGoal);
    addLocalTransaction(contribution.newExpense);
  }


  return (
    <DataCacheContext.Provider value={{
      transactions,
      savingsGoals,
      loans,
      purchases,
      currencySymbol,
      loading,
      error,
      refreshData: fetchData,
      addLocalTransaction,
      updateLocalTransaction,
      deleteLocalTransaction,
      addLocalSavingsGoal,
      updateLocalSavingsGoal,
      deleteLocalSavingsGoal,
      addLocalLoan,
      updateLocalLoan,
      deleteLocalLoan,
      addLocalPurchase,
      updateLocalPurchase,
      deleteLocalPurchase,
      processContribution,
    }}>
      {children}
    </DataCacheContext.Provider>
  );
};

export const useDataCache = () => useContext(DataCacheContext);
