import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { localRepository } from '@/lib/db/LocalRepository';
import { getSession, signOut, supabase } from '@/lib/supabase';
import type { Business, Language, Profile } from '@/types/schema';

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  business: Business | null;
  loading: boolean;
  language: Language;
  setLanguage: (lang: Language) => void;
  setProfile: (p: Profile | null) => void;
  setBusiness: (b: Business | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<Language>('bn');

  useEffect(() => {
    getSession().then((s) => {
      setSession(s);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user?.id) return;
    (async () => {
      const prof = await localRepository.getProfile(session.user.id);
      setProfile(prof);
      const businesses = await localRepository.getBusinesses(session.user.id);
      setBusiness(businesses[0] ?? null);
    })();
  }, [session?.user?.id]);

  const value = useMemo(
    () => ({
      session,
      profile,
      business,
      loading,
      language,
      setLanguage,
      setProfile,
      setBusiness,
      logout: async () => {
        await signOut();
        setProfile(null);
        setBusiness(null);
      },
    }),
    [session, profile, business, loading, language],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
