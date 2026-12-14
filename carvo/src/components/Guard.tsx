import { Navigate, Outlet } from 'react-router-dom'; import { useAuth } from '../context/AuthContext';
/** UX gate only. Real authorization is RLS + triggers in the database. */
export default function Guard({ roles }: { roles?: string[] }) {
  const { profile, loading } = useAuth();
  if (loading) return <div className="skel" style={{ height: 200 }} />;
  if (!profile || profile.is_suspended) return <Navigate to="/login" replace />;
  if (roles && !roles.some(r => profile.roles.includes(r))) return <Navigate to="/" replace />;
  return <Outlet />;
}
