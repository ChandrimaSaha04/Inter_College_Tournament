import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import Landing from '../pages/Landing';

export default function LandingGate() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Landing />;
  return <Layout />;
}
