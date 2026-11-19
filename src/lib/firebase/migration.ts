
'use server';

import { collection, doc, getDocs, writeBatch, Timestamp, DocumentData } from 'firebase/firestore';
import { db } from './config';
import { parse } from 'date-fns';

// --- IMPORTANT ---
// This is a one-time migration script. Run it from a controlled environment.
// It is recommended to back up your Firestore data before running this script.

const collectionsToMigrate = [
    { name: 'income', dateField: 'date' },
    { name: 'expenses', dateField: 'date' },
    { name: 'transactions', dateField: 'date' }, // For backwards compatibility
    { name: 'loans', dateField: 'dueDate' },
    { name: 'purchases', dateField: 'dueDate' },
    { name: 'savingsGoals', dateField: 'deadline' },
];

/**
 * Parses a date string from 'dd-MM-yyyy' format into a JavaScript Date object.
 * Returns null if the format is invalid.
 */
function parseDateString(dateStr: string): Date | null {
    if (!dateStr || typeof dateStr !== 'string') return null;
    try {
        // The 'dd-MM-yyyy' format string is crucial for date-fns to parse correctly.
        const parsedDate = parse(dateStr, 'dd-MM-yyyy', new Date());
        if (isNaN(parsedDate.getTime())) {
            // Also try to parse ISO strings, just in case
            const isoParsed = new Date(dateStr);
             if (isNaN(isoParsed.getTime())) return null;
             return isoParsed;
        }
        return parsedDate;
    } catch (e) {
        console.error(`Could not parse date string: "${dateStr}"`, e);
        return null;
    }
}

/**
 * Migrates date strings to Timestamps for a specific user.
 * @param userId - The ID of the user whose data needs to be migrated.
 * @returns An object with counts of successfully migrated and failed documents.
 */
export async function migrateUserDatesToTimestamp(userId: string): Promise<{ migrated: number; failed: number }> {
    if (!userId) {
        throw new Error("A userId must be provided to run the migration.");
    }

    console.log(`Starting date migration for user: ${userId}`);
    let migratedCount = 0;
    let failedCount = 0;
    
    for (const collectionInfo of collectionsToMigrate) {
        const { name: collectionName, dateField } = collectionInfo;
        const collectionRef = collection(db, `users/${userId}/${collectionName}`);
        
        try {
            const querySnapshot = await getDocs(collectionRef);
            if (querySnapshot.empty) {
                console.log(`Collection '${collectionName}' is empty or does not exist for this user. Skipping.`);
                continue;
            }

            let batch = writeBatch(db);
            let batchSize = 0;

            for (const document of querySnapshot.docs) {
                const data = document.data();
                const dateValue = data[dateField];

                // Only migrate if the field is a string
                if (typeof dateValue === 'string') {
                    const jsDate = parseDateString(dateValue);

                    if (jsDate) {
                        const docRef = doc(db, `users/${userId}/${collectionName}`, document.id);
                        batch.update(docRef, { [dateField]: Timestamp.fromDate(jsDate) });
                        batchSize++;
                        migratedCount++;
                        console.log(`[${collectionName}] Staged update for doc ${document.id}: '${dateValue}' -> ${jsDate.toISOString()}`);
                    } else {
                        failedCount++;
                        console.warn(`[${collectionName}] Failed to parse date for doc ${document.id}. Value: '${dateValue}'`);
                    }
                }
                
                // Firestore batches have a limit of 500 operations.
                if (batchSize >= 490) {
                    await batch.commit();
                    console.log(`Committed a batch of ${batchSize} updates for '${collectionName}'.`);
                    batch = writeBatch(db); // Re-initialize batch for the next set of operations
                    batchSize = 0;
                }
            }

            if (batchSize > 0) {
                await batch.commit();
                console.log(`Committed the final batch of ${batchSize} updates for '${collectionName}'.`);
            } else {
                 console.log(`No string dates found to migrate in '${collectionName}'.`);
            }

        } catch (error) {
            console.error(`An error occurred during migration for collection '${collectionName}':`, error);
            failedCount += 1; // Mark the whole collection as failed for simplicity
        }
    }

    console.log('--- Migration Summary ---');
    console.log(`Successfully migrated documents: ${migratedCount}`);
    console.log(`Failed to parse/migrate documents: ${failedCount}`);
    console.log('-------------------------');

    return { migrated: migratedCount, failed: failedCount };
}
