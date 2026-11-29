import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase.ts';

export interface AppUserProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  plan: 'free' | 'pro';
  proExpiresAt: string | null;
  preferredLang: string;
  hasVotedShopFeature?: boolean;
}

interface AuthContextValue {
  firebaseUser: User | null;
  profile: AppUserProfile | null;
  isSignedIn: boolean;
  loading: boolean;
  isPro: boolean;
  signInWithGoogle: () => Promise<void>;
  signInQuick: (params: {
    provider: 'email' | 'mobile_otp' | 'github' | 'apple';
    identifier: string;
    displayName?: string;
  }) => Promise<void>;
  upgradeToPro: () => Promise<{ ok: boolean; message: string }>;
  logout: () => Promise<void>;
  getAuthHeaders: () => Promise<Record<string, string>>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const LOCAL_SESSION_KEY = 'pcbuddy_session_token_v2';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppUserProfile | null>(null);
  const [localSessionToken, setLocalSessionToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(LOCAL_SESSION_KEY);
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const idTokenRef = useRef<string | null>(null);

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = {};
    if (firebaseUser) {
      const freshToken = await firebaseUser.getIdToken();
      idTokenRef.current = freshToken;
      headers['Authorization'] = `Bearer ${freshToken}`;
    } else if (localSessionToken) {
      headers['Authorization'] = `Bearer ${localSessionToken}`;
    } else if (idTokenRef.current) {
      headers['Authorization'] = `Bearer ${idTokenRef.current}`;
    }
    return headers;
  }, [firebaseUser, localSessionToken]);

  const syncWithServer = useCallback(
    async (user: User | null, customToken: string | null) => {
      try {
        const headers: Record<string, string> = {};
        if (user) {
          const token = await user.getIdToken();
          idTokenRef.current = token;
          headers['Authorization'] = `Bearer ${token}`;
        } else if (customToken) {
          headers['Authorization'] = `Bearer ${customToken}`;
        } else {
          idTokenRef.current = null;
        }
        if (!headers['Authorization']) {
          setProfile(null);
          return;
        }
        const res = await fetch('/api/me', { headers });
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.user) {
            setProfile(data.user);
          } else {
            setProfile(null);
          }
        }
      } catch (err) {
        console.error('Session sync failed:', err);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      syncWithServer(user, localSessionToken);
    });
    return () => unsubscribe();
  }, [syncWithServer, localSessionToken]);

  const signInWithGoogle = useCallback(async () => {
    const cred = await signInWithPopup(auth, googleAuthProvider);
    setFirebaseUser(cred.user);
    setLocalSessionToken(null);
    try {
      sessionStorage.removeItem(LOCAL_SESSION_KEY);
    } catch {
      // ignore
    }
    await syncWithServer(cred.user, null);
  }, [syncWithServer]);

  const signInQuick = useCallback(
    async ({
      provider,
      identifier,
      displayName,
    }: {
      provider: 'email' | 'mobile_otp' | 'github' | 'apple';
      identifier: string;
      displayName?: string;
    }) => {
      const res = await fetch('/api/auth/quick-signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, identifier, displayName }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not complete sign-in.');
      }
      if (data.sessionToken) {
        setLocalSessionToken(data.sessionToken);
        try {
          sessionStorage.setItem(LOCAL_SESSION_KEY, data.sessionToken);
        } catch {
          // ignore
        }
      }
      if (data.user) {
        setProfile(data.user);
      }
    },
    []
  );

  const upgradeToPro = useCallback(async () => {
    const headers = await getAuthHeaders();
    if (!headers['Authorization']) {
      return { ok: false, message: 'Please sign in first to activate ₹49/month Pro.' };
    }
    const res = await fetch('/api/subscription/upgrade', {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, message: data.error || 'Upgrade failed' };
    }
    if (data.user) {
      setProfile(data.user);
    }
    return {
      ok: true,
      message:
        data.message ||
        'PC Buddy Pro (₹49/month) activated! Ad-free browsing + instant price-drop notifications unlocked.',
    };
  }, [getAuthHeaders]);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore if signed in via quick session
    }
    idTokenRef.current = null;
    setFirebaseUser(null);
    setLocalSessionToken(null);
    setProfile(null);
    try {
      sessionStorage.removeItem(LOCAL_SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  const refreshSession = useCallback(async () => {
    await syncWithServer(firebaseUser, localSessionToken);
  }, [syncWithServer, firebaseUser, localSessionToken]);

  const isPro = profile?.plan === 'pro';
  const isSignedIn = Boolean(profile);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        isSignedIn,
        loading,
        isPro,
        signInWithGoogle,
        signInQuick,
        upgradeToPro,
        logout,
        getAuthHeaders,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
