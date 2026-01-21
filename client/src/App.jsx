import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './routes/PrivateRoute';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard';
import Onboarding from './pages/Onboarding';
import Subjects from './pages/Subjects';
import Schedule from './pages/Schedule';
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';

import AIChat from './pages/AIChat';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import StudyPreferences from './pages/StudyPreferences';

// Layout wrapper for protected routes
const AppLayout = ({ children }) => (
  <div className="flex min-h-screen font-sans relative">
    {/* Floating 3D Shapes */}
    <div className="floating-shape shape-1"></div>
    <div className="floating-shape shape-2"></div>

    <Sidebar />
    <div className="flex-1 flex flex-col relative z-0">
      <Navbar />
      <main className="flex-1 p-6 overflow-y-auto">
        {children}
      </main>
    </div>
  </div>
);

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/onboarding" element={<Onboarding />} />

      {/* Protected Routes */}
      <Route element={<PrivateRoute />}>
        <Route path="/" element={<AppLayout><Dashboard /></AppLayout>} />
        <Route path="/subjects" element={<AppLayout><Subjects /></AppLayout>} />
        <Route path="/schedule" element={<AppLayout><Schedule /></AppLayout>} />
        <Route path="/analytics" element={<AppLayout><Analytics /></AppLayout>} />
        <Route path="/chat" element={<AppLayout><AIChat /></AppLayout>} />
        <Route path="/settings" element={<AppLayout><Settings /></AppLayout>} />
        <Route path="/update-plan" element={<AppLayout><StudyPreferences /></AppLayout>} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
