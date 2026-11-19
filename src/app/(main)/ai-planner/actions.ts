'use server';

import { generateBudgetBlueprint, type BudgetBlueprint } from '@/lib/financial-engine';
import type { Loan, Purchase, SavingsGoal, Transaction, UserProfile } from '@/lib/types';
import { getAuthenticatedUser } from '@/lib/firebase/server-auth';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

type PlannerData = {
    transactions: Transaction[];
    savingsGoals: SavingsGoal[];
    loans: Loan[];
    purchases: Purchase[];
    profile: UserProfile | null;
}

/**
 * Saves a financial blueprint to the user's subcollection in Firestore.
 * This is a server-only function and must be called from a Server Action.
 * @param userId The ID of the user.
 * @param blueprintData The blueprint data to save.
 * @returns The ID of the newly created document.
 */
// The auth check is now performed in the calling server action `getBudgetPlan`.
async function saveFinancialBlueprint(userId: string, blueprintData: BudgetBlueprint) {
    try {
        const blueprintCollectionRef = collection(db, `users/${userId}/financialBlueprints`);
        
        const dataToSave = {
            ...blueprintData,
            generatedAt: serverTimestamp(),
        }

        const docRef = await addDoc(blueprintCollectionRef, dataToSave);
        return docRef.id;
    } catch (error) {
        console.error("Error saving financial blueprint:", error);
        throw new Error("Could not save the financial blueprint to the database.");
    }
};


export async function getBudgetPlan(data: PlannerData, userId: string): Promise<{ message: string; data: BudgetBlueprint | null; }> {
    // Authenticate the user on the server-side.
    const user = await getAuthenticatedUser();
    if (!user || user.uid !== userId) {
        return {
            message: "Permission denied. User is not authenticated or does not match.",
            data: null,
        };
    }
    
    const { transactions, savingsGoals, loans, purchases, profile } = data;
    
    if (!profile) {
        return {
            message: "User profile is missing.",
            data: null,
        };
    }

    try {
        const result = generateBudgetBlueprint({
            transactions,
            savingsGoals,
            loans: loans.filter(l => l.status === 'Unpaid'),
            purchases: purchases.filter(p => (p.amountPaid || 0) < p.totalDue),
            currency: profile.currency || 'USD'
        });

        if (!result) {
            return {
                message: "Not enough data to generate a budget plan. Please add more income and expense history.",
                data: null
            }
        }
        
        await saveFinancialBlueprint(userId, result);

        return {
            message: "success",
            data: result,
        };
    } catch (error) {
        console.error("Error in getBudgetPlan action:", error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred while generating the plan.";
        return {
            message: `An error occurred while generating the budget plan: ${errorMessage}`,
            data: null,
        }
    }
}
