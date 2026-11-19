'use client';

import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut,
    updateProfile,
    GoogleAuthProvider,
    signInWithPopup
} from "firebase/auth";
import { auth } from "./config";

const googleProvider = new GoogleAuthProvider();

export async function signUpWithEmail(email: string, password_one: string, displayName: string) {
    try {
        const { user } = await createUserWithEmailAndPassword(auth, email, password_one);
        await updateProfile(user, { displayName });
        return { user, error: null };
    } catch (error: any) {
        return { user: null, error: error.message };
    }
}

export async function signInWithEmail(email: string, password_one: string) {
    try {
        const { user } = await signInWithEmailAndPassword(auth, email, password_one);
        return { user, error: null };
    } catch (error: any) {
        return { user: null, error: error.message };
    }
}

export async function signInWithGoogle() {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;
        return { user, error: null };
    } catch (error: any) {
        return { user: null, error: error.message };
    }
}

export async function signOutFromApp() {
    try {
        await signOut(auth);
        return { error: null };
    } catch (error: any) {
        return { error: error.message };
    }
}
