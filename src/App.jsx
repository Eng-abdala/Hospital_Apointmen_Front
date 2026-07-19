import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ManageUsers from './pages/ManageUsers';
import ManageDoctors from './pages/ManageDoctors';
import Appointments from './pages/Appointments';
import Patients from './pages/Patients';
import Specializations from './pages/Specializations';
import MedicalHistory from './pages/MedicalHistory';
import Prescriptions from './pages/Prescriptions';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route 
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/users" element={<ManageUsers />} />
            <Route path="/doctors" element={<ManageDoctors />} />
            <Route path="/appointments" element={<Appointments />} />
            <Route path="/patients" element={<Patients />} />
            <Route path="/specializations" element={<Specializations />} />
            <Route path="/medical-history" element={<MedicalHistory />} />
            <Route path="/prescriptions" element={<Prescriptions />} />
          </Route>

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
