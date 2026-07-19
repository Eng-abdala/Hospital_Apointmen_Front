import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useContext(AuthContext);

  const adminLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: '📊' },
    { name: 'Users', path: '/users', icon: '👥' },
    { name: 'Doctors', path: '/doctors', icon: '👨‍⚕️' },
    { name: 'Patients', path: '/patients', icon: '🏥' },
    { name: 'Specializations', path: '/specializations', icon: '⚕️' },
    { name: 'Appointments', path: '/appointments', icon: '📅' },
    { name: 'Medical History', path: '/medical-history', icon: '📋' },
    { name: 'Prescriptions', path: '/prescriptions', icon: '💊' },
  ];

  const doctorLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: '📊' },
    { name: 'Appointments', path: '/appointments', icon: '📅' },
    { name: 'Patients', path: '/patients', icon: '🏥' },
    { name: 'Medical History', path: '/medical-history', icon: '📋' },
    { name: 'Prescriptions', path: '/prescriptions', icon: '💊' },
  ];

  const patientLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: '📊' },
    { name: 'Appointments', path: '/appointments', icon: '📅' },
    { name: 'Doctors', path: '/doctors', icon: '👨‍⚕️' },
    { name: 'Medical History', path: '/medical-history', icon: '📋' },
    { name: 'Prescriptions', path: '/prescriptions', icon: '💊' },
  ];

  let links = [];
  if (user?.role === 'ROLE_ADMIN') links = adminLinks;
  else if (user?.role === 'ROLE_DOCTOR') links = doctorLinks;
  else if (user?.role === 'ROLE_PATIENT') links = patientLinks;
  else links = patientLinks; // default fallback

  return (
    <div className="w-64 bg-[#1e2336] text-white flex flex-col min-h-screen">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-white mb-1">Hospital System</h2>
        <p className="text-gray-400 text-sm">{user?.role?.replace('ROLE_', '')} Console</p>
      </div>
      <nav className="flex-1 mt-4">
        {links.map((link) => (
          <NavLink
            key={link.name}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center px-6 py-3 my-1 hover:bg-[#2d324b] transition-colors ${
                isActive ? 'bg-[#4f46e5] border-l-4 border-white' : 'text-gray-300'
              }`
            }
          >
            <span className="mr-3">{link.icon}</span>
            <span className="font-medium">{link.name}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
