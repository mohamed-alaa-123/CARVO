import { useNavigate } from 'react-router-dom'; import { resetPassword } from '../services/auth'; import { useUI } from '../context/UIContext';
export default function ResetPassword() { const nav = useNavigate(); const { toast } = useUI();
  return <form className="card auth" onSubmit={async e => { e.preventDefault(); const p = new FormData(e.currentTarget).get('p') as string; if (p.length < 8) return toast('Min 8 chars', 'err'); const r = await resetPassword(p); if (r.error) toast('Failed', 'err'); else { toast('Password updated'); nav('/login'); } }}>
    <label>New password<input name="p" type="password" minLength={8} autoComplete="new-password" /></label><button className="btn">Update</button></form>; }
