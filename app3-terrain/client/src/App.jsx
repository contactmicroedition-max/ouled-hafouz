import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { initAutoSync, refreshBaremes, syncPending } from './lib/sync';
import Layout from './components/Layout';
import Login from './pages/Login';
import Home from './pages/Home';
import CensusNew from './pages/CensusNew';
import CensusList from './pages/CensusList';
import Supervisor from './pages/Supervisor';

function Protected({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function Boot() {
  const { user } = useAuth();
  useEffect(() => {
    if (!user) return;
    initAutoSync();
    refreshBaremes();
    if (navigator.onLine) syncPending();
  }, [user]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <Boot />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Protected><Layout /></Protected>}>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home"        element={<Home />} />
          <Route path="/census/new"  element={<CensusNew />} />
          <Route path="/census/list" element={<CensusList />} />
          <Route path="/supervisor"  element={<Supervisor />} />
        </Route>
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </AuthProvider>
  );
}
