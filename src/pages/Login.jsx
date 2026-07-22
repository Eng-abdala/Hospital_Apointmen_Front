import React, { useState, useContext } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import logo from '../assets/logo.png';
import { FiMail, FiLock } from 'react-icons/fi';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, token } = useContext(AuthContext);
  const navigate = useNavigate();

  // If already logged in, go to dashboard
  if (token) {
    return <Navigate to="/dashboard" />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await api.post('/auth/login', { username, password });
      login(
        { 
          username: response.data.username, 
          role: response.data.role, 
          userId: response.data.userId 
        }, 
        response.data.token
      );
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <img src={logo} alt="HealthHub logo" className="h-12 w-12 rounded-xl object-cover" />
            <h1 className="text-3xl font-bold text-gray-800">Jaziira Hosptial</h1>
          </div>
          <p className="text-gray-600">Appointment Booking  System</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Welcome Back</h2>
            <p className="text-gray-600 text-sm mt-1">Sign in to your account</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 flex justify-between gap-3 text-red-800">
              <p>{error}</p>
              <button type="button" onClick={() => setError('')} className="text-red-500 hover:text-red-700">&times;</button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block text-sm font-medium text-gray-700">
              Username
              <span className="text-red-500 ml-1">*</span>
              <span className="relative block mt-1">
                <FiMail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Enter your username" required className="w-full border border-gray-300 rounded-lg py-2 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </span>
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Password
              <span className="text-red-500 ml-1">*</span>
              <span className="relative block mt-1">
                <FiLock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required className="w-full border border-gray-300 rounded-lg py-2 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </span>
            </label>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-medium rounded-lg py-2 hover:bg-blue-700 disabled:opacity-60">
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-gray-600">
          Don't have an account? <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-700">Register here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
