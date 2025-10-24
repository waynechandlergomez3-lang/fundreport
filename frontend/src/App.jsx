import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, Container } from '@mui/material';
import Navigation from './components/Navigation';
import FundRequestPage from './pages/FundRequests/FundRequestPage';
import AnalyticsPage from './pages/AnalyticsPage';
import IncidentReportPage from './pages/IncidentReports/IncidentReportPage';
import AdminDashboard from './pages/Admin/AdminDashboard';
import LoginPage from './pages/LoginPage';

function App() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navigation />
      <Container component="main" sx={{ mt: 4, mb: 4, flex: 1 }}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<RequireAuth><FundRequestPage /></RequireAuth>} />
          <Route path="/incidents" element={<RequireAuth><IncidentReportPage /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth><AdminDashboard /></RequireAuth>} />
          <Route path="/analytics" element={<RequireAuth><AnalyticsPage /></RequireAuth>} />
        </Routes>
      </Container>
    </Box>
  );
}

function RequireAuth({ children }) {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default App;
