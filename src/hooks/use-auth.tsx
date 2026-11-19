'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from 'react';
import { onIdTokenChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { createUserDocument, getUserProfile } from '@/lib/firebase/firestore';
import { resolveGoogleRedirect } from '@/lib/firebase/auth';
import { UserProfile } from '@/lib/types';
import { useTheme } from '@/components/providers/theme-provider';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  profileSetupComplete: boolean | null;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  profileSetupComplete: null,
  refreshProfile: async () => {},
});

function setCookie(name: string, value: string, days: number) {
  let expires = '';
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    expires = '; expires=' + date.toUTCString();
  }
  const secure =
    typeof window !== 'undefined' && window.location.protocol === 'https:'
      ? '; Secure'
      : '';
  document.cookie =
    name + '=' + (value || '') + expires + '; path=/; SameSite=Lax' + secure;
}

function eraseCookie(name: string) {
  document.cookie = name + '=; Max-Age=-99999999; path=/;';
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileSetupComplete, setProfileSetupComplete] = useState<boolean | null>(null);
  const { setTheme } = useTheme();

  const refreshProfile = useCallback(async () => {
    if (user) {
      const userProfile = await getUserProfile(user.uid);
      if (userProfile) {
        setProfile(userProfile);
        setProfileSetupComplete(userProfile.profileSetupComplete);
        if (userProfile.theme === 'dark' || userProfile.theme === 'light') {
          setTheme(userProfile.theme);
        }
      }
    }
  }, [user, setTheme]);

  useEffect(() => {
    // Complete any pending mobile Google Sign-In redirect flow
    resolveGoogleRedirect();

    const unsubscribe = onIdTokenChanged(auth, async (currentUser) => {
      setLoading(true);
      if (currentUser) {
        setUser(currentUser);
        try {
          const idToken = await currentUser.getIdToken();
          setCookie('session', idToken, 1);
        } catch (err) {
          console.error('Error refreshing ID token (possibly offline):', err);
        }

        try {
          await createUserDocument(currentUser);
          const userProfile = await getUserProfile(currentUser.uid);
          if (userProfile) {
            setProfile(userProfile);
            setProfileSetupComplete(userProfile.profileSetupComplete);
            if (userProfile.theme === 'dark' || userProfile.theme === 'light') {
              setTheme(userProfile.theme);
            }
          } else {
            setProfile(null);
            setProfileSetupComplete(false);
          }
        } catch (err) {
          console.error('Error loading user profile:', err);
        }
      } else {
        setUser(null);
        setProfile(null);
        setProfileSetupComplete(null);
        eraseCookie('session');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setTheme]);

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, profileSetupComplete, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
