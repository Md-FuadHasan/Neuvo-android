
export type Transaction = {
  id: string;
  name: string;
  type: 'Income' | 'Expense';
  category: string;
  amount: number;
  date: string;
  method: 'Cash' | 'Card' | 'Credit';
};

export type SavingsGoal = {
  id: string;
  name:string;
  source: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
};

export type Loan = {
  id: string;
  lender: string;
  borrower: string;
  amount: number;
  amountPaid: number;
  dueDate: string;
  status: 'Paid' | 'Unpaid';
};

export type Purchase = {
  id: string;
  shopName: string;
  totalDue: number;
  amountPaid: number;
  dueDate: string;
  items: { name: string; amount: number }[];
};

export type BankInfo = {
  bankName: string;
  cardName: string;
};

export type UserProfile = {
  uid: string;
  email: string | null;
  displayName: string | null;
  mobile?: string;
  profession?: string;
  banks?: BankInfo[];
  profileSetupComplete: boolean;
  currency?: string;
  monthlyBudget?: number;
  enableNotifications?: boolean;
  theme?: 'light' | 'dark';
};

export type BudgetBlueprint = {
    summary: string;
    monthlyIncome: number;
    totalBudget: number;
    amountForDebt: number;
    amountForSavings: number;
    budgetBreakdown: {
        category: string;
        recommendedAmount: number;
        actualAmount: number;
        comment: string;
    }[];
    topRecommendations: string[];
};


export type FinancialBlueprint = BudgetBlueprint & {
  id: string;
  generatedAt: any; // Firestore ServerTimestamp
};

export type ContributionResult = {
  updatedGoal: SavingsGoal;
  newExpense: Transaction;
}
