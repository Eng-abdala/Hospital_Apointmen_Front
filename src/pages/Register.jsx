import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import logo from '../assets/logo.png';
import { FiUser, FiMail, FiLock, FiPhone, FiCalendar, FiMapPin } from 'react-icons/fi';

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    fullName: '',
    dateOfBirth: '',
    phone: '',
    gender: 'MALE',
    address: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('');

  const handleFieldChange = (field, numericOnly = false) => (e) => {
    setFormData(prev => ({
      ...prev,
      [field]: numericOnly ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Step 1: Create user account
      setStep('Creating account…');
      const registerRes = await api.post('/auth/register', {
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });
      const registeredUserId = registerRes.data.id;

      // Step 2: Login to get JWT token
      setStep('Logging in…');
      const loginRes = await api.post('/auth/login', {
        username: formData.username,
        password: formData.password,
      });
      const token = loginRes.data.token;
      const userId = loginRes.data.userId;

      // Step 3: Create patient profile
      setStep('Saving patient profile…');
      await api.post(
        '/patients',
        {
          userId: registeredUserId,
          fullName: formData.fullName,
          dateOfBirth: formData.dateOfBirth,
          phone: formData.phone,
          gender: formData.gender,
          address: formData.address,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Step 4: Save auth state
      localStorage.setItem('token', token);
      localStorage.setItem('username', formData.username);
      localStorage.setItem('role', 'ROLE_PATIENT');
      localStorage.setItem('userId', userId);

      navigate('/login');
    } catch (err) {
      console.error(err);
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('role');
      localStorage.removeItem('userId');
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
      setStep('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-8 px-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <img src={logo} alt="HealthHub logo" className="h-12 w-12 rounded-xl object-cover" />
            <h1 className="text-3xl font-bold text-gray-800">HealthHub</h1>
          </div>
          <p className="text-gray-600">Create your account and start booking appointments</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Create Your Account</h2>
            <p className="text-gray-600 text-sm mt-1">Fill in your details to get started</p>
          </div>

          {error && <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 flex justify-between gap-3 text-red-800"><p>{error}</p><button type="button" onClick={() => setError('')} className="text-red-500 hover:text-red-700">&times;</button></div>}

          <form onSubmit={handleSubmit} className="space-y-6">
            <section>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-3 border-b-2 border-gray-200">Account Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <TextInput label="Username" icon={FiUser} value={formData.username} onChange={handleFieldChange('username')} placeholder="Create username" minLength={3} maxLength={50} pattern="[A-Za-z][A-Za-z0-9_]{2,49}" title="Start with a letter; use only letters, numbers, and underscores." required />
                <TextInput label="Email" type="email" icon={FiMail} value={formData.email} onChange={handleFieldChange('email')} placeholder="your@email.com" required />
                <TextInput label="Password" type="password" icon={FiLock} value={formData.password} onChange={handleFieldChange('password')} placeholder="8+ characters, Aa1 required" minLength={8} pattern="(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}" title="Use at least 8 characters, including one uppercase letter, one lowercase letter, and one number." required />
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-3 border-b-2 border-gray-200">Patient Profile</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextInput label="Full Name" icon={FiUser} value={formData.fullName} onChange={handleFieldChange('fullName')} placeholder="Enter full name" minLength={3} maxLength={100} pattern="[A-Za-z][A-Za-z .'-]{2,99}" title="Use letters, spaces, periods, apostrophes, or hyphens only." required />
                  <TextInput label="Phone Number" type="tel" icon={FiPhone} value={formData.phone} onChange={handleFieldChange('phone', true)} placeholder="10 digits" maxLength={10} pattern="[0-9]{10}" title="Enter exactly 10 digits." inputMode="numeric" required />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextInput label="Date of Birth" type="date" icon={FiCalendar} value={formData.dateOfBirth} onChange={handleFieldChange('dateOfBirth')} max={new Date().toISOString().split('T')[0]} required />
                  <label className="block text-sm font-medium text-gray-700">Gender<select className="w-full mt-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.gender} onChange={handleFieldChange('gender')}><option value="MALE">Male</option><option value="FEMALE">Female</option></select></label>
                </div>
                <TextInput label="Address" icon={FiMapPin} value={formData.address} onChange={handleFieldChange('address')} placeholder="Enter your address" />
              </div>
            </section>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-medium rounded-lg py-2 hover:bg-blue-700 disabled:opacity-60">{loading ? (step || 'Registering...') : 'Complete Registration'}</button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-gray-600">Already have an account? <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700">Login here</Link></p>
      </div>
    </div>
  );
};

function TextInput({ label, icon: Icon, required, ...inputProps }) {
  return (
    <label className="block text-sm font-medium text-gray-700">
      {label}{required && <span className="text-red-500 ml-1">*</span>}
      <span className="relative block mt-1">
        <Icon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input {...inputProps} required={required} className="w-full border border-gray-300 rounded-lg py-2 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </span>
    </label>
  );
}

export default Register;
