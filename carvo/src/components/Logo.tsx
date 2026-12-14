export function LogoIcon({ size = 30 }: { size?: number }) {
  return <svg width={size * 1.2} height={size} viewBox="0 0 120 100" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 66V54q0-9 8-12l12-22q4-8 13-8h24q10 0 15 8l10 18q12 3 12 16v12" /><path d="M44 42l10 10 22-22" /><path d="M42 74h38" /><circle cx="32" cy="74" r="11" /><circle cx="90" cy="74" r="11" /></svg>;
}
export default function Logo({ size = 24 }: { size?: number }) { return <span className="logo"><LogoIcon size={size + 8} /><span className="wm" style={{ fontSize: size }}>CAR<b>VO</b></span></span>; }
