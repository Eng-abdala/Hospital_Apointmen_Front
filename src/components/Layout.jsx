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
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />
      
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 shrink-0 border-b border-gray-200 bg-white shadow-sm">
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
        <main className="min-h-0 flex-1 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
