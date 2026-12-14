import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
export type Profile = { id: string; full_name: string; roles: string[]; is_suspended: boolean; is_verified: boolean };
const Ctx = createContext<{ profile: Profile | null; loading: boolean }>({ profile: null, loading: true });
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null); const [loading, setLoading] = useState(true);
  useEffect(() => {
    const load = async (uid?: string) => {
      if (!uid) { setProfile(null); setLoading(false); return; }
      const { data } = await supabase.from('profiles').select('id,full_name,roles,is_suspended,is_verified').eq('id', uid).single();
      setProfile(data); setLoading(false);
    };
    supabase.auth.getSession().then(({ data }: any) => load(data.session?.user.id));
    const { data: sub } = supabase.auth.onAuthStateChange((_e: any, s: any) => load(s?.user.id));
    return () => sub.subscription.unsubscribe();
  }, []);
  return <Ctx.Provider value={{ profile, loading }}>{children}</Ctx.Provider>;
}
