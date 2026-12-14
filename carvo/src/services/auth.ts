import { z } from 'zod'; import { supabase } from '../lib/supabase';
/** Egyptian mobile → E.164. Returns null when invalid. */
export const normPhone = (p: string) => { const d = p.replace(/[\s-]/g, ''); if (/^01[0125]\d{8}$/.test(d)) return '+2' + d; if (/^\+?201[0125]\d{8}$/.test(d)) return '+' + d.replace('+', ''); return null; };
const phone = z.string().refine(v => !!normPhone(v), 'invalid phone');
export const RegisterSchema = z.object({ fullName: z.string().min(2).max(80), phone, password: z.string().min(8, 'min 8 chars').regex(/[0-9]/, 'needs a number') });
export const LoginSchema = z.object({ phone, password: z.string().min(1) });
export async function register(v: z.infer<typeof RegisterSchema>) {
  const p = RegisterSchema.parse(v); const { error } = await supabase.auth.signUp({ phone: normPhone(p.phone)!, password: p.password, options: { data: { full_name: p.fullName } } });
  if (error) throw new Error('registerFailed');
}
export async function login(v: z.infer<typeof LoginSchema>) { const p = LoginSchema.parse(v); const { error } = await supabase.auth.signInWithPassword({ phone: normPhone(p.phone)!, password: p.password }); if (error) throw new Error('loginFailed'); }
export const loginGoogle = () => supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } });
export const sendOtp = (p: string) => supabase.auth.signInWithOtp({ phone: normPhone(p)! });
export const verifyOtp = (p: string, token: string) => supabase.auth.verifyOtp({ phone: normPhone(p)!, token, type: 'sms' });
export const logout = () => supabase.auth.signOut();
export const resetPassword = (password: string) => supabase.auth.updateUser({ password });
