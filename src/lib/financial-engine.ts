
import type { Transaction, SavingsGoal, Loan, Purchase } from './types';
import { differenceInMonths, parseISO, max, min } from 'date-fns';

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

type PlannerInput = {
    transactions: Transaction[];
    savingsGoals: SavingsGoal[];
    loans: Loan[];
    purchases: Purchase[];
    currency: string;
}

const COMMON_CATEGORIES = ['Housing', 'Food', 'Transport', 'Entertainment', 'Utilities', 'Shopping', 'Personal Care'];

export function generateBudgetBlueprint(input: PlannerInput): BudgetBlueprint | null {
    const { transactions, savingsGoals, loans, purchases, currency } = input;
    
    const incomeTransactions = transactions.filter(t => t.type === 'Income');
    const expenseTransactions = transactions.filter(t => t.type === 'Expense');

    // If there is no income or no expense history at all, we cannot create a plan.
    if (incomeTransactions.length === 0 || expenseTransactions.length === 0) {
        return null;
    }
    
    // --- 1. Data Analysis ---
    const allDates = transactions.map(t => parseISO(t.date));
    const oldestTransactionDate = min(allDates);
    const newestTransactionDate = max(allDates);

    // Calculate month count based on actual transaction history. Ensure at least 1.
    const monthDiff = differenceInMonths(newestTransactionDate, oldestTransactionDate);
    const monthCount = monthDiff === 0 ? 1 : monthDiff + 1;
    
    // --- 2. Calculate Key Metrics ---
    const totalIncome = incomeTransactions.reduce((acc, t) => acc + t.amount, 0);
    const monthlyIncome = totalIncome / monthCount;

    const expensesByCategory: Record<string, number> = {};
    expenseTransactions.forEach(t => {
        const category = t.category || 'Uncategorized';
        expensesByCategory[category] = (expensesByCategory[category] || 0) + t.amount;
    });

    const totalExpenses = expenseTransactions.reduce((acc, t) => acc + t.amount, 0);
    const monthlyExpenses = totalExpenses / monthCount;

    // --- 3. Plan for Debts & Savings ---
    const totalOutstandingDebt = loans.reduce((acc, l) => acc + (l.amount - (l.amountPaid || 0)), 0) + 
                                 purchases.reduce((acc, p) => acc + (p.totalDue - (p.amountPaid || 0)), 0);

    // Suggest paying off debt over 12 months, or a minimum payment. More complex logic could be added here.
    const amountForDebt = totalOutstandingDebt > 0 ? Math.max(50, totalOutstandingDebt / 12) : 0;

    // Suggest saving 15% of income, or a minimum amount
    const amountForSavings = Math.max(50, monthlyIncome * 0.15); 
    
    // --- 4. Create Budget Breakdown ---
    const availableForBudget = monthlyIncome - amountForDebt - amountForSavings;
    const totalBudget = availableForBudget > 0 ? availableForBudget : 0;
    
    const budgetBreakdown = Object.entries(expensesByCategory).map(([category, totalAmount]) => {
        const actualAmount = totalAmount / monthCount;
        const percentageOfExpenses = totalExpenses > 0 ? (totalAmount / totalExpenses) : 0;
        const recommendedAmount = totalBudget * percentageOfExpenses;
        let comment = "Spending is about average.";
        if (actualAmount > recommendedAmount * 1.2 && recommendedAmount > 0) comment = "High spending in this area.";
        if (actualAmount < recommendedAmount * 0.8 && recommendedAmount > 0) comment = "Spending is well-managed.";

        return { category, recommendedAmount, actualAmount, comment };
    });

    // Add any common categories the user didn't spend in
    COMMON_CATEGORIES.forEach(cat => {
        if (!budgetBreakdown.find(b => b.category === cat)) {
            budgetBreakdown.push({
                category: cat,
                recommendedAmount: 0,
                actualAmount: 0,
                comment: "No spending recorded recently."
            });
        }
    });

    // --- 5. Generate Summary & Recommendations ---
    const summary = `Based on your financial activity over the last ${monthCount} month(s), your estimated monthly income is ${currency}${monthlyIncome.toFixed(2)}. We've created a budget of ${currency}${totalBudget.toFixed(2)} for your expenses, allocating ${currency}${amountForDebt.toFixed(2)} for debt payments and ${currency}${amountForSavings.toFixed(2)} towards your savings.`;

    const topRecommendations: string[] = [];
    // Rec 1: Top spending category
    const topCategory = budgetBreakdown.sort((a,b) => b.actualAmount - a.actualAmount)[0];
    if (topCategory && topCategory.actualAmount > 0) {
        topRecommendations.push(`Your highest spending is in '${topCategory.category}'. Review transactions here to find potential savings.`);
    }

    // Rec 2: Savings goal
    const activeSavingGoal = savingsGoals.find(g => g.currentAmount < g.targetAmount);
    if(activeSavingGoal) {
        topRecommendations.push(`Focus on your '${activeSavingGoal.name}' goal. Our suggested ${currency}${amountForSavings.toFixed(2)}/month will help you reach it.`);
    } else {
        topRecommendations.push(`Consider setting a new savings goal to stay motivated. Even small goals help build good habits.`);
    }

    // Rec 3: Debt
    if (amountForDebt > 0) {
        topRecommendations.push(`Continue making consistent payments towards your debts. Paying them off will free up more cash flow.`);
    } else if (loans.length > 0 || purchases.length > 0) {
        // This case handles if all debts are paid off
        topRecommendations.push(`Great job paying off your debts! Now you can accelerate your savings and investments.`);
    } else {
        topRecommendations.push(`You are debt-free! This is a great achievement. Focus on building your savings and investments.`);
    }

    return {
        summary,
        monthlyIncome,
        totalBudget,
        amountForDebt,
        amountForSavings,
        budgetBreakdown: budgetBreakdown.sort((a,b) => b.recommendedAmount - a.recommendedAmount),
        topRecommendations,
    };
}
