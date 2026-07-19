import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    doctors: 0,
    patients: 0,
    appointments: 0,
    specializations: 0,
  });

  // Mock data for the progress bars representing appointment statuses
  const statusData = [
    { label: 'Scheduled', count: 12, color: 'bg-blue-500', bg: 'bg-blue-100', text: 'text-blue-700' },
    { label: 'Completed', count: 45, color: 'bg-green-500', bg: 'bg-green-100', text: 'text-green-700' },
    { label: 'Cancelled', count: 3, color: 'bg-red-500', bg: 'bg-red-100', text: 'text-red-700' },
  ];

  const totalAppointments = statusData.reduce((acc, curr) => acc + curr.count, 0);

  useEffect(() => {
    // Ideally we would fetch real stats here
    // For now, we simulate fetching the counts from the API endpoints
    const fetchStats = async () => {
      try {
        const [docs, pats, appts, specs] = await Promise.all([
          api.get('/doctors').catch(() => ({ data: [] })),
          api.get('/patients').catch(() => ({ data: [] })),
          api.get('/appointments').catch(() => ({ data: [] })),
          api.get('/specializations').catch(() => ({ data: [] }))
        ]);

        setStats({
          doctors: docs.data.length || 5, // fallback for UI demo if empty
          patients: pats.data.length || 12,
          appointments: appts.data.length || 60,
          specializations: specs.data.length || 4,
        });
      } catch (err) {
        console.error('Error fetching stats', err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Dashboard</h1>
        <p className="text-gray-500">Overview of the Hospital Management System.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-2xl font-bold text-gray-800">{stats.specializations}</span>
            <div className="w-8 h-8 rounded bg-purple-100 flex items-center justify-center text-purple-600">⚕️</div>
          </div>
          <span className="text-gray-500 font-medium">Specializations</span>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-2xl font-bold text-gray-800">{stats.patients}</span>
            <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center text-blue-600">🏥</div>
          </div>
          <span className="text-gray-500 font-medium">Patients</span>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-2xl font-bold text-gray-800">{stats.doctors}</span>
            <div className="w-8 h-8 rounded bg-yellow-100 flex items-center justify-center text-yellow-600">👨‍⚕️</div>
          </div>
          <span className="text-gray-500 font-medium">Doctors</span>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-2xl font-bold text-gray-800">{stats.appointments}</span>
            <div className="w-8 h-8 rounded bg-green-100 flex items-center justify-center text-green-600">📅</div>
          </div>
          <span className="text-gray-500 font-medium">Appointments</span>
        </div>
      </div>

      {/* Progress Bars Section */}
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-6">Appointment Status Breakdown</h3>
        
        <div className="space-y-6">
          {statusData.map((status) => {
            const percentage = totalAppointments === 0 ? 0 : Math.round((status.count / totalAppointments) * 100);
            
            return (
              <div key={status.label} className="flex items-center">
                <div className="w-32">
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${status.bg} ${status.text}`}>
                    {status.label}
                  </span>
                </div>
                
                <div className="flex-1 mx-4">
                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${status.color} rounded-full transition-all duration-500`} 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="w-8 text-right font-medium text-gray-600">
                  {status.count}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
