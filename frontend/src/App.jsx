import { useEffect, useState } from "react";
import { healthCheck } from "./services/api"; // adjust the path if api.js is in another folder
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LandingGate from './components/LandingGate';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import CollegeList from './pages/CollegeList';
import CollegeRegister from './pages/CollegeRegister';
import TournamentList from './pages/TournamentList';
import TournamentCreate from './pages/TournamentCreate';
import TournamentDetails from './pages/TournamentDetails';
import TournamentRules from './pages/TournamentRules';
import TournamentRegister from './pages/TournamentRegister';
import TeamList from './pages/TeamList';
import TeamCreate from './pages/TeamCreate';
import PlayerList from './pages/PlayerList';
import PlayerAdd from './pages/PlayerAdd';
import PlayerVerify from './pages/PlayerVerify';
import MatchList from './pages/MatchList';
import MatchCreate from './pages/MatchCreate';
import MatchSchedule from './pages/MatchSchedule';
import MatchScore from './pages/MatchScore';
import Results from './pages/Results';
import Reports from './pages/Reports';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<LandingGate />}>
        <Route element={<ProtectedRoute />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="colleges" element={<CollegeList />} />
          <Route path="college-register" element={<CollegeRegister />} />
          <Route path="tournaments" element={<TournamentList />} />
          <Route path="tournaments/create" element={<TournamentCreate />} />
          <Route path="tournaments/:id" element={<TournamentDetails />} />
          <Route path="tournaments/:id/register" element={<TournamentRegister />} />
          <Route path="tournaments/:id/rules" element={<TournamentRules />} />
          <Route path="teams" element={<TeamList />} />
          <Route path="teams/create" element={<TeamCreate />} />
          <Route path="players" element={<PlayerAdd />} />
          <Route path="players/add" element={<PlayerAdd />} />
          <Route path="players/:teamId" element={<PlayerList />} />
          <Route path="players/verify" element={<PlayerVerify />} />
          <Route path="matches" element={<MatchList />} />
          <Route path="matches/create" element={<MatchCreate />} />
          <Route path="matches/:id/schedule" element={<MatchSchedule />} />
          <Route path="matches/:id/score" element={<MatchScore />} />
          <Route path="tournaments/:id/results" element={<Results />} />
          <Route path="reports" element={<Reports />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default function App() {
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setWaking(true), 3000);
    healthCheck().finally(() => {
      clearTimeout(timer);
      setWaking(false);
    });
  }, []);

  return (
    <AuthProvider>
      {waking && (
        <div style={{ background: "#fef3c7", padding: "8px", textAlign: "center" }}>
          Waking up the server, please wait up to a minute…
        </div>
      )}
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
