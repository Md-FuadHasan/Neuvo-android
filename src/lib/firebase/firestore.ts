

import { doc, setDoc, getDoc, collection, addDoc, getDocs, query, Timestamp, updateDoc, deleteDoc, writeBatch, runTransaction, serverTimestamp, where } from "firebase/firestore";
import { db } from "./config";
import type { User } from "firebase/auth";
import type { Transaction, SavingsGoal, Loan, Purchase, UserProfile, BankInfo, FinancialBlueprint, ContributionResult } from "@/lib/types";

// Function to create a user document in Firestore
export const createUserDocument = async (user: User) => {
    const userDocRef = doc(db, "users", user.uid);
    const userDocSnap = await getDoc(userDocRef);

    if (!userDocSnap.exists()) {
        const { email, displayName } = user;
        try {
            await setDoc(userDocRef, {
                email,
                displayName: displayName || 'New User',
                createdAt: new Date(),
                profileSetupComplete: false,
                mobile: '',
                profession: '',
                banks: [],
                currency: 'USD',
                monthlyBudget: 2500,
            });
        } catch (error) {
            console.error("Error creating user document:", error);
        }
    }
    return userDocRef;
};

// Function to get a user's full profile
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
    const userDocRef = doc(db, "users", userId);
    try {
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            return {
                uid: userDocSnap.id,
                email: data.email,
                displayName: data.displayName,
                profileSetupComplete: data.profileSetupComplete || false,
                mobile: data.mobile || '',
                profession: data.profession || '',
                banks: data.banks || [],
                currency: data.currency || 'USD',
                monthlyBudget: data.monthlyBudget || 2500,
                enableNotifications: data.enableNotifications,
                theme: data.theme,
            };
        }
        return null;
    } catch (error) {
        console.error("Error fetching user profile:", error);
        return null;
    }
}

// Function to update user profile
export const updateUserProfile = async (userId: string, data: Partial<Omit<UserProfile, 'uid' | 'email'>>) => {
     const userDocRef = doc(db, "users", userId);
     // Use merge: true to only update provided fields and not overwrite the whole doc
     await setDoc(userDocRef, data, { merge: true });
}

// Universal date parser for Firestore data
const parseFirestoreDate = (dateField: any): string => {
    if (dateField instanceof Timestamp) {
        return dateField.toDate().toISOString().split('T')[0]; // Format to YYYY-MM-DD
    }
    if (typeof dateField === 'string') {
        try {
            const parsed = new Date(dateField);
            // Check if parsing was successful
            if (!isNaN(parsed.getTime())) {
                return parsed.toISOString().split('T')[0];
            }
        } catch (e) {
            // Ignore parsing errors and fall through
        }
    }
    // Fallback for other potential formats, or return a default/error string
    return new Date().toISOString().split('T')[0];
}

// Function to add a transaction for a specific user to the correct collection
export const addTransaction = async (userId: string, transaction: Omit<Transaction, 'id' | 'date'> & { date: Date }) => {
    try {
        const collectionName = transaction.type === 'Income' ? 'income' : 'expenses';
        const collectionRef = collection(db, `users/${userId}/${collectionName}`);
        const transactionWithTimestamp = {
            ...transaction,
            date: Timestamp.fromDate(transaction.date)
        }
        const docRef = await addDoc(collectionRef, transactionWithTimestamp);
        return docRef.id;
    } catch (error) {
        console.error("Error adding transaction: ", error);
        throw error;
    }
};

// Function to update a transaction
export const updateTransaction = async (userId: string, transaction: Omit<Transaction, 'id' | 'date'> & { id: string; date: Date }) => {
    const { id, type, ...data } = transaction;
    const collectionName = type === 'Income' ? 'income' : 'expenses';
    const transactionRef = doc(db, `users/${userId}/${collectionName}`, id);
    const transactionWithTimestamp = { ...data, type, date: Timestamp.fromDate(new Date(transaction.date)) };
    await updateDoc(transactionRef, transactionWithTimestamp as any);
}

// Function to delete a transaction
export const deleteTransaction = async (userId: string, transactionId: string, type: 'Income' | 'Expense') => {
    const collectionName = type === 'Income' ? 'income' : 'expenses';
    const transactionRef = doc(db, `users/${userId}/${collectionName}`, transactionId);
    await deleteDoc(transactionRef);
}

// Function to fetch ONLY income transactions for a specific user
export const getIncomeTransactions = async (userId: string): Promise<Transaction[]> => {
    let income: Transaction[] = [];
    try {
        // 1. Fetch from the new 'income' collection
        const incomeCollectionRef = collection(db, `users/${userId}/income`);
        const incomeSnapshot = await getDocs(query(incomeCollectionRef));
        income = incomeSnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                date: parseFirestoreDate(data.date),
                type: 'Income'
            } as Transaction;
        });

        // 2. Fetch from the old 'transactions' collection (for backwards compatibility)
        const oldTransactionsRef = collection(db, `users/${userId}/transactions`);
        const oldIncomeQuery = query(oldTransactionsRef, where('type', '==', 'Income'));
        const oldIncomeSnapshot = await getDocs(oldIncomeQuery);
        const oldIncome = oldIncomeSnapshot.docs.map(doc => {
             const data = doc.data();
            return {
                id: doc.id,
                ...data,
                date: parseFirestoreDate(data.date),
                type: 'Income'
            } as Transaction;
        });

        // 3. Combine and de-duplicate (preferring new data over old)
        const combined = [...income, ...oldIncome];
        const uniqueIds = new Set<string>();
        return combined.filter(tx => {
            if (uniqueIds.has(tx.id)) {
                return false;
            }
            uniqueIds.add(tx.id);
            return true;
        });

    } catch (error) {
        console.error("Error fetching income transactions: ", error);
        return income; // Return what we have, even if one query fails
    }
};

// Function to fetch ONLY expense transactions for a specific user
export const getExpenseTransactions = async (userId: string): Promise<Transaction[]> => {
    let expenses: Transaction[] = [];
    try {
         // 1. Fetch from the new 'expenses' collection
        const expenseCollectionRef = collection(db, `users/${userId}/expenses`);
        const expenseSnapshot = await getDocs(query(expenseCollectionRef));
        expenses = expenseSnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                date: parseFirestoreDate(data.date),
                type: 'Expense'
            } as Transaction;
        });

        // 2. Fetch from the old 'transactions' collection (for backwards compatibility)
        const oldTransactionsRef = collection(db, `users/${userId}/transactions`);
        const oldExpenseQuery = query(oldTransactionsRef, where('type', '==', 'Expense'));
        const oldExpenseSnapshot = await getDocs(oldExpenseQuery);
        const oldExpenses = oldExpenseSnapshot.docs.map(doc => {
             const data = doc.data();
            return {
                id: doc.id,
                ...data,
                date: parseFirestoreDate(data.date),
                type: 'Expense'
            } as Transaction;
        });
        
        // 3. Combine and de-duplicate (preferring new data over old)
        const combined = [...expenses, ...oldExpenses];
        const uniqueIds = new Set<string>();
        return combined.filter(tx => {
            if (uniqueIds.has(tx.id)) {
                return false;
            }
            uniqueIds.add(tx.id);
            return true;
        });
    } catch (error) {
        console.error("Error fetching expense transactions: ", error);
        return expenses; // Return what we have, even if one query fails
    }
};


// Function to add a savings goal for a specific user
export const addSavingsGoal = async (userId: string, goal: Omit<SavingsGoal, 'id' | 'deadline'> & { deadline: Date }) => {
    try {
        const savingsGoalsCollectionRef = collection(db, `users/${userId}/savingsGoals`);
        const goalWithTimestamp = { ...goal, deadline: Timestamp.fromDate(goal.deadline) };
        const docRef = await addDoc(savingsGoalsCollectionRef, goalWithTimestamp);
        return docRef.id;
    } catch (error) {
        console.error("Error adding savings goal: ", error);
        throw error;
    }
}

// Function to update a savings goal for a specific user
export const updateSavingsGoal = async (userId: string, goal: Omit<SavingsGoal, 'id' | 'deadline'> & { id: string; deadline: Date }) => {
    try {
        const { id, ...goalData } = goal;
        const goalDocRef = doc(db, `users/${userId}/savingsGoals`, id);
        const goalWithTimestamp = {
            ...goalData,
            deadline: Timestamp.fromDate(new Date(goal.deadline))
        }
        await updateDoc(goalDocRef, goalWithTimestamp as any);
    } catch (error) {
        console.error("Error updating savings goal: ", error);
        throw error;
    }
}

// Function to delete a savings goal for a specific user
export const deleteSavingsGoal = async (userId: string, goalId: string) => {
    try {
        const goalDocRef = doc(db, `users/${userId}/savingsGoals`, goalId);
        await deleteDoc(goalDocRef);
    } catch (error) {
        console.error("Error deleting savings goal: ", error);
        throw error;
    }
}

// Function to fetch savings goals for a specific user
export const getSavingsGoals = async (userId: string): Promise<SavingsGoal[]> => {
    try {
        const savingsGoalsCollectionRef = collection(db, `users/${userId}/savingsGoals`);
        const q = query(savingsGoalsCollectionRef);
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                deadline: parseFirestoreDate(data.deadline),
            } as SavingsGoal;
        });
    } catch (error) {
        console.error("Error fetching savings goals: ", error);
        return [];
    }
};

// Function to add a loan for a specific user
export const addLoan = async (userId: string, loan: Omit<Loan, 'id' | 'dueDate'> & { dueDate: Date }) => {
    try {
        const loansCollectionRef = collection(db, `users/${userId}/loans`);
        const loanWithTimestamp = { 
            ...loan, 
            amountPaid: loan.amountPaid || 0,
            dueDate: Timestamp.fromDate(loan.dueDate) 
        };
        const docRef = await addDoc(loansCollectionRef, loanWithTimestamp);
        return docRef.id;
    } catch (error) {
        console.error("Error adding loan: ", error);
        throw error;
    }
}

// Function to update a loan
export const updateLoan = async (userId: string, loan: Omit<Loan, 'id' | 'dueDate'> & { id: string; dueDate: Date }) => {
    const { id, ...data } = loan;
    const loanRef = doc(db, `users/${userId}/loans`, id);
    const loanWithTimestamp = { ...data, dueDate: Timestamp.fromDate(new Date(data.dueDate)) };
    await updateDoc(loanRef, loanWithTimestamp as any);
}

// Function to delete a loan
export const deleteLoan = async (userId: string, loanId: string) => {
    const loanRef = doc(db, `users/${userId}/loans`, loanId);
    await deleteDoc(loanRef);
}


// Function to fetch loans for a specific user
export const getLoans = async (userId: string): Promise<Loan[]> => {
    try {
        const loansCollectionRef = collection(db, `users/${userId}/loans`);
        const q = query(loansCollectionRef);
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                amountPaid: data.amountPaid || 0,
                dueDate: parseFirestoreDate(data.dueDate),
            } as Loan;
        });
    } catch (error) {
        console.error("Error fetching loans: ", error);
        return [];
    }
};

// Function to add a purchase for a specific user
export const addPurchase = async (userId: string, purchase: Omit<Purchase, 'id' | 'dueDate'> & { dueDate: Date }) => {
    try {
        const purchasesCollectionRef = collection(db, `users/${userId}/purchases`);
        const purchaseWithTimestamp = { ...purchase, dueDate: Timestamp.fromDate(purchase.dueDate) };
        const docRef = await addDoc(purchasesCollectionRef, purchaseWithTimestamp);
        return docRef.id;
    } catch (error) {
        console.error("Error adding purchase: ", error);
        throw error;
    }
}

// Function to update a purchase
export const updatePurchase = async (userId: string, purchase: Omit<Purchase, 'id' | 'dueDate'> & {id: string; dueDate: Date}) => {
    const { id, ...data } = purchase;
    const purchaseRef = doc(db, `users/${userId}/purchases`, id);
    const purchaseWithTimestamp = { ...data, dueDate: Timestamp.fromDate(new Date(data.dueDate)) };
    await updateDoc(purchaseRef, purchaseWithTimestamp as any);
}

// Function to delete a purchase
export const deletePurchase = async (userId: string, purchaseId: string) => {
    const purchaseRef = doc(db, `users/${userId}/purchases`, purchaseId);
    await deleteDoc(purchaseRef);
}

// Function to fetch purchases for a specific user
export const getPurchases = async (userId: string): Promise<Purchase[]> => {
    try {
        const purchasesCollectionRef = collection(db, `users/${userId}/purchases`);
        const q = query(purchasesCollectionRef);
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                amountPaid: data.amountPaid || 0,
                dueDate: parseFirestoreDate(data.dueDate),
            } as Purchase;
        });
    } catch (error) {
        console.error("Error fetching purchases: ", error);
        return [];
    }
};

// Function to process a loan payment
export const processLoanPayment = async (
    userId: string,
    loanId: string,
    paymentAmount: number,
    paymentMethod: 'Cash' | 'Card',
    paymentDate: Date,
): Promise<{updatedLoan: Loan, newExpenseId: string}> => {
    const loanRef = doc(db, `users/${userId}/loans`, loanId);
    const expenseRef = collection(db, `users/${userId}/expenses`);
    
    const newExpenseId = doc(expenseRef).id;

    try {
        let updatedLoanData: Loan | null = null;

        await runTransaction(db, async (transaction) => {
            const loanDoc = await transaction.get(loanRef);
            if (!loanDoc.exists()) {
                throw "Loan document does not exist!";
            }

            const loanData = loanDoc.data() as Omit<Loan, 'id'>;
            const newAmountPaid = (loanData.amountPaid || 0) + paymentAmount;
            
            if (newAmountPaid > loanData.amount) {
                throw "Payment amount exceeds remaining balance.";
            }
            
            const newStatus = newAmountPaid >= loanData.amount ? 'Paid' : 'Unpaid';
            
            updatedLoanData = {
                ...loanData,
                id: loanId,
                amountPaid: newAmountPaid,
                status: newStatus,
                dueDate: parseFirestoreDate(loanData.dueDate),
            };

            // 1. Update the loan's amountPaid and status
            transaction.update(loanRef, { amountPaid: newAmountPaid, status: newStatus });

            // 2. Create a new expense transaction for the payment
            const newExpense = {
                name: `Loan Payment to ${loanData.lender}`,
                category: 'Loan',
                amount: paymentAmount,
                date: Timestamp.fromDate(paymentDate),
                method: paymentMethod,
                type: 'Expense'
            };
            transaction.set(doc(expenseRef, newExpenseId), newExpense);
        });

        if (!updatedLoanData) throw new Error("Transaction failed to return updated loan data.");
        
        return { updatedLoan: updatedLoanData, newExpenseId };

    } catch (e) {
        console.error("Transaction failed: ", e);
        throw e;
    }
};


// Function to process a purchase payment
export const processPurchasePayment = async (
    userId: string,
    purchaseId: string,
    paymentAmount: number,
    paymentMethod: 'Cash' | 'Card',
    paymentDate: Date,
): Promise<{updatedPurchase: Purchase, newExpenseId: string}> => {
    const purchaseRef = doc(db, `users/${userId}/purchases`, purchaseId);
    const expenseRef = collection(db, `users/${userId}/expenses`);

    const newExpenseId = doc(expenseRef).id;

    try {
        let updatedPurchaseData: Purchase | null = null;
        await runTransaction(db, async (transaction) => {
            const purchaseDoc = await transaction.get(purchaseRef);
            if (!purchaseDoc.exists()) {
                throw "Purchase document does not exist!";
            }

            const purchaseData = purchaseDoc.data() as Omit<Purchase, 'id'>;
            const newAmountPaid = (purchaseData.amountPaid || 0) + paymentAmount;
            
            if (newAmountPaid > purchaseData.totalDue) {
                throw "Payment amount exceeds remaining balance.";
            }

            updatedPurchaseData = {
                ...purchaseData,
                id: purchaseId,
                amountPaid: newAmountPaid,
                dueDate: parseFirestoreDate(purchaseData.dueDate),
            };

            // 1. Update the purchase's amountPaid
            transaction.update(purchaseRef, { amountPaid: newAmountPaid });

            // 2. Create a new expense transaction for the payment
            const newExpense = {
                name: `Installment for: ${purchaseData.shopName}`,
                category: 'Credit Purchase',
                amount: paymentAmount,
                date: Timestamp.fromDate(paymentDate),
                method: paymentMethod,
                type: 'Expense'
            };
            transaction.set(doc(expenseRef, newExpenseId), newExpense);
        });

        if (!updatedPurchaseData) throw new Error("Transaction failed to return updated purchase data.");
        
        return { updatedPurchase: updatedPurchaseData, newExpenseId };
    } catch (e) {
        console.error("Transaction failed: ", e);
        throw e;
    }
};

// Function to process a savings goal contribution
export const processSavingsContribution = async (
    userId: string,
    goalId: string,
    amount: number,
    date: Date,
    method: 'Card' | 'Cash'
): Promise<ContributionResult> => {
    const goalRef = doc(db, `users/${userId}/savingsGoals`, goalId);
    const expenseCollectionRef = collection(db, `users/${userId}/expenses`);
    const expenseDocRef = doc(expenseCollectionRef); // Create a new doc ref for the expense

    try {
        let result: ContributionResult | null = null;
        await runTransaction(db, async (transaction) => {
            const goalDoc = await transaction.get(goalRef);
            if (!goalDoc.exists()) {
                throw new Error("Savings goal not found.");
            }

            const goalData = goalDoc.data() as Omit<SavingsGoal, 'id'>;
            const newCurrentAmount = goalData.currentAmount + amount;

            if (newCurrentAmount > goalData.targetAmount) {
                // Prevent over-saving, or handle it differently if desired
                throw new Error("Contribution exceeds target amount.");
            }

            // 1. Update the savings goal
            transaction.update(goalRef, { currentAmount: newCurrentAmount });

            // 2. Create the new expense record
            const newExpenseData = {
                name: `Contribution to: ${goalData.name}`,
                category: 'Savings Contribution',
                amount: amount,
                date: Timestamp.fromDate(date),
                method: method,
                type: 'Expense' as const,
            };
            transaction.set(expenseDocRef, newExpenseData);
            
            // Prepare the data to return
            result = {
                updatedGoal: {
                    ...goalData,
                    id: goalId,
                    currentAmount: newCurrentAmount,
                    deadline: parseFirestoreDate(goalData.deadline),
                },
                newExpense: {
                    ...newExpenseData,
                    id: expenseDocRef.id,
                    date: date.toISOString().split('T')[0],
                },
            };
        });

        if (!result) {
            throw new Error("Transaction failed and did not return a result.");
        }

        return result;

    } catch (error) {
        console.error("Savings contribution transaction failed: ", error);
        throw error;
    }
}

// Permanently delete all user financial data and profile document (Google Play compliance)
export const deleteAllUserData = async (userId: string): Promise<void> => {
    const subcollections = [
        'income',
        'expenses',
        'transactions',
        'savingsGoals',
        'loans',
        'purchases',
        'financialBlueprints',
    ];

    for (const sub of subcollections) {
        const colRef = collection(db, `users/${userId}/${sub}`);
        const snapshot = await getDocs(colRef);
        if (!snapshot.empty) {
            // Firestore writeBatch supports up to 500 ops per commit
            const docs = snapshot.docs;
            for (let i = 0; i < docs.length; i += 450) {
                const batch = writeBatch(db);
                docs.slice(i, i + 450).forEach((d) => batch.delete(d.ref));
                await batch.commit();
            }
        }
    }

    const userDocRef = doc(db, "users", userId);
    await deleteDoc(userDocRef);
};

