
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { onIdTokenChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { createUserDocument, getUserProfile } from '@/lib/firebase/firestore';
import { UserProfile } from '@/lib/types';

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

// Function to set a cookie
function setCookie(name: string, value: string, days: number) {
    let expires = "";
    if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days*24*60*60*1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "")  + expires + "; path=/";
}

function eraseCookie(name: string) {   
    document.cookie = name+'=; Max-Age=-99999999;';  
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileSetupComplete, setProfileSetupComplete] = useState<boolean | null>(null);

  const refreshProfile = useCallback(async () => {
    if (user) {
        const userProfile = await getUserProfile(user.uid);
        if (userProfile) {
            setProfile(userProfile);
            setProfileSetupComplete(userProfile.profileSetupComplete);
        }
    }
  }, [user]);

  useEffect(() => {
    const unsubscribe = onIdTokenChanged(auth, async (user) => {
      setLoading(true);
      if (user) {
        setUser(user);
        const idToken = await user.getIdToken();
        
        // Set the session cookie for server-side authentication
        setCookie("session", idToken, 1);

        await createUserDocument(user);
        const userProfile = await getUserProfile(user.uid);
        if (userProfile) {
            setProfile(userProfile);
            setProfileSetupComplete(userProfile.profileSetupComplete);
        } else {
            setProfile(null);
            setProfileSetupComplete(false);
        }
      } else {
        setUser(null);
        setProfile(null);
        setProfileSetupComplete(null);
        // Clear the session cookie on sign out
        eraseCookie("session");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, profileSetupComplete, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
