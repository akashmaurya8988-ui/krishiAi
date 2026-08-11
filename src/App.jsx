import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { auth } from './config/firebase';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import CropRecommendation from './pages/CropRecommendation';
import DiseaseDetection from './pages/DiseaseDetection';
import FertilizerAdvisor from './pages/FertilizerAdvisor';
import MarketPrices from './pages/MarketPrices';
import Chatbot from './pages/Chatbot';
import AdminDashboard from './pages/AdminDashboard';

const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(user => setIsAuthenticated(!!user));
    return () => unsubscribe();
  }, []);
  if (isAuthenticated === null) return <div className="min-h-screen flex items-center justify-center text-xl font-bold text-green-700">Verifying Session...</div>;
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/crop-recommend" element={<ProtectedRoute><CropRecommendation /></ProtectedRoute>} />
        <Route path="/disease-detect" element={<ProtectedRoute><DiseaseDetection /></ProtectedRoute>} />
        <Route path="/fertilizer" element={<ProtectedRoute><FertilizerAdvisor /></ProtectedRoute>} />
        <Route path="/market" element={<ProtectedRoute><MarketPrices /></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><Chatbot /></ProtectedRoute>} />
        <Route path="/admin-dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;