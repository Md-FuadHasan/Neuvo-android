'use client';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  deleteUser,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  EmailAuthProvider,
} from "firebase/auth";
import { auth } from "./config";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export async function signUpWithEmail(
  email: string,
  password_one: string,
  displayName: string
) {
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

/**
 * Signs in with Google using popup first, automatically falling back to
 * redirect flow when popups are blocked or unsupported on Android mobile browsers.
 */
export async function signInWithGoogle(): Promise<{
  user: any;
  error: string | null;
  redirected?: boolean;
}> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return { user: result.user, error: null, redirected: false };
  } catch (error: any) {
    const code = error?.code || "";
    if (
      code === "auth/popup-blocked" ||
      code === "auth/operation-not-supported-in-this-environment" ||
      code === "auth/cancelled-popup-request"
    ) {
      try {
        await signInWithRedirect(auth, googleProvider);
        return { user: null, error: null, redirected: true };
      } catch (redirectError: any) {
        return { user: null, error: redirectError.message };
      }
    }
    return { user: null, error: error.message };
  }
}

export async function resolveGoogleRedirect() {
  try {
    const result = await getRedirectResult(auth);
    return result?.user || null;
  } catch (error) {
    console.error("Error resolving Google sign-in redirect:", error);
    return null;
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

/**
 * Permanently deletes the signed-in Firebase Auth account.
 * Supports optional password re-authentication or Google re-auth if required.
 */
export async function deleteFirebaseAccount(password?: string): Promise<{
  success: boolean;
  requiresRecentLogin?: boolean;
  error?: string;
}> {
  const user = auth.currentUser;
  if (!user) {
    return { success: false, error: "No authenticated user found." };
  }

  try {
    if (password && user.email) {
      const credential = EmailAuthProvider.credential(user.email, password);
      await reauthenticateWithCredential(user, credential);
    }
    await deleteUser(user);
    return { success: true };
  } catch (error: any) {
    if (error?.code === "auth/requires-recent-login") {
      const usesGoogle = user.providerData.some((p) => p.providerId === "google.com");
      if (usesGoogle && !password) {
        try {
          await reauthenticateWithPopup(user, googleProvider);
          await deleteUser(user);
          return { success: true };
        } catch (reauthError: any) {
          return {
            success: false,
            requiresRecentLogin: true,
            error:
              reauthError?.message ||
              "Please sign out and sign back in before deleting your account.",
          };
        }
      }
      return {
        success: false,
        requiresRecentLogin: true,
        error: "For your security, please enter your password or sign in again to confirm deletion.",
      };
    }
    return { success: false, error: error?.message || "Failed to delete account." };
  }
}
