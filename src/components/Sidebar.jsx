import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  MdDashboard, 
  MdPeople, 
  MdMedicalServices, 
  MdLocalHospital,
  MdCalendarToday,
  MdHistory,
  MdMedication,
  MdBusiness 
} from 'react-icons/md';
import logo from '../assets/logo.png';

const Sidebar = () => {
  const { user } = useContext(AuthContext);

  const adminLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: MdDashboard },
    { name: 'Users', path: '/users', icon: MdPeople },
    { name: 'Doctors', path: '/doctors', icon: MdMedicalServices },
    { name: 'Patients', path: '/patients', icon: MdLocalHospital },
    { name: 'Specializations', path: '/specializations', icon: MdBusiness },
    { name: 'Appointments', path: '/appointments', icon: MdCalendarToday },
    { name: 'Medical History', path: '/medical-history', icon: MdHistory },
    { name: 'Prescriptions', path: '/prescriptions', icon: MdMedication },
  ];

  const doctorLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: MdDashboard },
    { name: 'Appointments', path: '/appointments', icon: MdCalendarToday },
    { name: 'Patients', path: '/patients', icon: MdLocalHospital },
    { name: 'Medical History', path: '/medical-history', icon: MdHistory },
    { name: 'Prescriptions', path: '/prescriptions', icon: MdMedication },
  ];

  const patientLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: MdDashboard },
    { name: 'Appointments', path: '/appointments', icon: MdCalendarToday },
    { name: 'Doctors', path: '/doctors', icon: MdMedicalServices },
    { name: 'Medical History', path: '/medical-history', icon: MdHistory },
    { name: 'Prescriptions', path: '/prescriptions', icon: MdMedication },
  ];

  let links = [];
  if (user?.role === 'ROLE_ADMIN') links = adminLinks;
  else if (user?.role === 'ROLE_DOCTOR') links = doctorLinks;
  else if (user?.role === 'ROLE_PATIENT') links = patientLinks;
  else links = patientLinks;

  return (
    <aside className="sticky top-0 h-screen w-64 shrink-0 bg-gradient-to-b from-blue-700 to-blue-900 text-white flex flex-col shadow-xl">
      {/* Logo Section */}
      <div className="p-6 border-b border-blue-600">
        <div className="flex items-center gap-2 mb-2">
          <img src={logo} alt="HealthHub logo" className="h-9 w-9 rounded-lg object-cover" />
          <h2 className="text-2xl font-bold">HealthHub</h2>
        </div>
        <p className="text-blue-200 text-xs font-medium uppercase tracking-wider">
          {user?.role?.replace('ROLE_', '')} Console
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
                  isActive 
                    ? 'bg-blue-500 text-white shadow-md' 
                    : 'text-blue-100 hover:bg-blue-600 hover:text-white'
                }`
              }
            >
              <Icon size={20} />
              <span className="font-medium">{link.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
