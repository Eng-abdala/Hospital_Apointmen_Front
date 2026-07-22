import React, { useContext } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { AuthContext } from '../context/AuthContext';
import { MdLogout } from 'react-icons/md';
import { FiUser } from 'react-icons/fi';

const Layout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="bg-white shadow-sm h-16 border-b border-gray-200">
          <div className="h-full px-8 flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-700">
              <FiUser size={20} className="text-blue-600" />
              <span className="font-medium">Welcome, <span className="text-blue-600 font-semibold">{user?.username}</span></span>
            </div>
            
            <button onClick={handleLogout} className="flex items-center gap-2 rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700">
              <MdLogout size={18} />
              <span>Logout</span>
            </button>
          </div>
        </header>
        
        {/* Main Content Area */}
        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
