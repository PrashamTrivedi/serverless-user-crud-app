import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { configureAmplify } from './services/auth';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import './App.css';

const App: React.FC = () => {
  useEffect(() => {
    const userPoolId = process.env.REACT_APP_USER_POOL_ID;
    const userPoolClientId = process.env.REACT_APP_USER_POOL_CLIENT_ID;
    const region = process.env.REACT_APP_AWS_REGION || 'us-east-1';

    if (userPoolId && userPoolClientId) {
      configureAmplify(userPoolId, userPoolClientId, region);
    } else {
      console.warn('AWS Cognito configuration missing. Please set environment variables.');
    }
  }, []);

  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;