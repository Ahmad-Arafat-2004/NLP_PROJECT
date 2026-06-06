import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLang } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { useCursorGlow } from './hooks/useCursorGlow';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ChatbotPage from './pages/ChatbotPage';
import AdminPanel from './pages/AdminPanel';
import StudentRoadmap from './pages/StudentRoadmap';
import AboutPage from './pages/AboutPage';
import LoadingScreen from './components/ui/LoadingScreen';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { user, isAdmin } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/chat" replace />;
  return children;
}

function AppRoutes() {
  useCursorGlow();
  const { isAr } = useLang();

  return (
    <div dir={isAr ? 'rtl' : 'ltr'}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<Navigate to="/chat" replace />} />
        <Route path="/chat" element={
          <PrivateRoute><ChatbotPage /></PrivateRoute>
        } />
        <Route path="/admin" element={
          <AdminRoute><AdminPanel /></AdminRoute>
        } />
        <Route path="/student" element={
          <PrivateRoute><StudentRoadmap /></PrivateRoute>
        } />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(t);
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <ToastProvider>
              <AppRoutes />
            </ToastProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
