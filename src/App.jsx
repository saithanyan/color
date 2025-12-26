import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import keycloak from './keycloak';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import ConsultantDashboard from './pages/ConsultantDashboard';
import './App.css';

const App = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize Keycloak but do not automatically check-sso to avoid redirects on load
    keycloak.init({
      onLoad: undefined,
      checkLoginIframe: false,
      pkceMethod: 'S256'
    }).then(auth => {
      setAuthenticated(auth);
      setLoading(false);
    }).catch((err) => {
      console.error("Keycloak init failed", err);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="loading-screen">Loading Hueme 3.0...</div>;
  }

  const handleLogin = async () => {
    console.log("Attempting login...");
    try {
      await keycloak.login();
    } catch (error) {
      console.error("Login failed:", error);
      alert("Login failed: " + JSON.stringify(error));
    }
  };

  const PrivateRoute = ({ children, role }) => {
    if (!authenticated) {
      return <Navigate to="/" />;
    }
    if (role && !keycloak.hasRealmRole(role)) {
      return <div className="error-screen">Access Denied. Role {role} required.</div>;
    }
    return children;
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={
          authenticated ? (
            keycloak.hasRealmRole("CONSULTANT") ? <Navigate to="/consultant" /> : <Navigate to="/dashboard" />
          ) : (
            <Landing onLogin={handleLogin} />
          )
        } />

        <Route path="/dashboard" element={
          <PrivateRoute>
            <Dashboard keycloak={keycloak} />
          </PrivateRoute>
        } />

        <Route path="/consultant" element={
          <PrivateRoute role="CONSULTANT">
            <ConsultantDashboard keycloak={keycloak} />
          </PrivateRoute>
        } />
      </Routes>
    </Router>
  );
};

export default App;
