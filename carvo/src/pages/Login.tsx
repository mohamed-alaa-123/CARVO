import { useState } from 'react'; import { useNavigate } from 'react-router-dom'; import { login, register, loginGoogle, sendOtp, verifyOtp, LoginSchema, RegisterSchema } from '../services/auth'; import { useUI } from '../context/UIContext';
export default function Login() {
  const { T, toast } = useUI(); const nav = useNavigate(); const [mode, setMode] = useState<'in' | 'up' | 'otp'>('in'); const [busy, setBusy] = useState(false); const [errs, setErrs] = useState<Record<string, string>>({}); const [ph, setPh] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const v = Object.fromEntries(new FormData(e.currentTarget)) as any; setErrs({});
    if (mode === 'otp') { setBusy(true); const r = await verifyOtp(ph, v.code); setBusy(false); if (r.error) return toast(T('الكود غلط', 'Wrong code'), 'err'); return nav('/'); }
    const parsed = (mode === 'in' ? LoginSchema : RegisterSchema).safeParse(v);
    if (!parsed.success) { setErrs(Object.fromEntries(parsed.error.issues.map(i => [String(i.path[0]), T('راجع البيانات', 'Check this field')]))); return; }
    setBusy(true);
    try { if (mode === 'in') { await login(v); nav('/'); } else { await register(v); setPh(v.phone); setMode('otp'); toast(T('اتبعتلك كود على الموبايل', 'We sent you a code by SMS')); } }
    catch { toast(T('البيانات غير صحيحة', 'Invalid details'), 'err'); } finally { setBusy(false); }
  }
  return <form className="card auth" onSubmit={submit} noValidate><div className="center" style={{ margin: '10px 0 16px' }}><div className="bigl" style={{ fontSize: 32, margin: 0 }}>CARVO</div></div>
    {mode !== 'otp' && <div className="chips" style={{ justifyContent: 'center' }}><button type="button" className={mode === 'in' ? 'on' : ''} onClick={() => setMode('in')}>{T('تسجيل دخول', 'Login')}</button><button type="button" className={mode === 'up' ? 'on' : ''} onClick={() => setMode('up')}>{T('حساب جديد', 'New account')}</button></div>}
    {mode === 'up' && <label>{T('الاسم', 'Full name')}<input name="fullName" autoComplete="name" aria-invalid={!!errs.fullName} /><small>{errs.fullName}</small></label>}
    {mode !== 'otp' ? <><label>{T('رقم الموبايل', 'Mobile number')}<input name="phone" type="tel" inputMode="tel" placeholder="01X XXXX XXXX" autoComplete="tel" aria-invalid={!!errs.phone} /><small>{errs.phone}</small></label>
      <label>{T('الباسورد', 'Password')}<input name="password" type="password" placeholder="••••••••" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} aria-invalid={!!errs.password} /><small>{errs.password}</small></label></>
      : <label>{T('كود التأكيد', 'Verification code')}<input name="code" inputMode="numeric" maxLength={6} autoComplete="one-time-code" /></label>}
    {mode === 'in' && <button type="button" className="ghost" style={{ color: 'var(--accent)', fontSize: 13 }} onClick={async () => { const el = document.querySelector<HTMLInputElement>('input[name=phone]'); if (!el?.value || !el.value.trim()) return toast(T('اكتب رقم الموبايل', 'Enter your mobile number'), 'err'); setPh(el.value); const r = await sendOtp(el.value); if (r.error) toast(T('الرقم غير صحيح', 'Invalid number'), 'err'); else { setMode('otp'); toast(T('اتبعتلك كود', 'Code sent')); } }}>{T('نسيت الباسورد؟', 'Forgot password?')}</button>}
    <button className="btn" style={{ width: '100%', marginTop: 8 }} disabled={busy}>{busy ? '…' : mode === 'in' ? T('دخول', 'Login') : mode === 'up' ? T('إنشاء حساب', 'Create account') : T('تأكيد', 'Verify')}</button>
    {mode !== 'otp' && <><p className="mu" style={{ textAlign: 'center' }}>{T('أو', 'or')}</p><button type="button" className="btn g" style={{ width: '100%' }} onClick={() => loginGoogle()}>{T('كمل بحساب جوجل', 'Continue with Google')}</button></>}</form>;
}
