import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import AdminStatistics from '../components/AdminStatistics';
import AppointmentStatusChart from '../components/AppointmentStatusChart';
import UserSummary from '../components/UserSummary';
import PageHeader from '../components/PageHeader';
import { MdDashboard } from 'react-icons/md';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const isAdmin = user?.role === 'ROLE_ADMIN';

  const [stats, setStats] = useState({
    doctors: 0,
    patients: 0,
    appointments: 0,
    specializations: 0,
  });

  const [statusData, setStatusData] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        if (!isAdmin) {
          const response = await api.get('/dashboard/summary');
          setSummary(response.data.metrics || {});
          return;
        }

        const response = await api.get('/dashboard/statistics');
        const data = response.data;

        setStats({
          doctors: data.doctors || 0,
          patients: data.patients || 0,
          appointments: data.appointments || 0,
          specializations: data.specializations || 0,
        });

        const colors = {
          SCHEDULED: ['bg-blue-500', 'bg-blue-100', 'text-blue-700'],
          COMPLETED: ['bg-green-500', 'bg-green-100', 'text-green-700'],
          CANCELLED: ['bg-red-500', 'bg-red-100', 'text-red-700'],
          CONFIRMED: ['bg-purple-500', 'bg-purple-100', 'text-purple-700'],
        };

        setStatusData(
          Object.entries(data.appointmentStatuses || {}).map(([label, count]) => {
            const [color, bg, text] = colors[label] || ['bg-gray-500', 'bg-gray-100', 'text-gray-700'];
            return { label, count, color, bg, text };
          })
        );
      } catch (err) {
        console.error('Error fetching stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [isAdmin]);

  return (
    <div className="space-y-8">
      <PageHeader
        icon={MdDashboard}
        title="Dashboard"
        subtitle={
          isAdmin 
            ? 'Live overview of the Hospital Management System.'
            : `Welcome, ${user?.username}. Use the menu to view your information.`
        }
      />

      {isAdmin ? (
        <>
          <AdminStatistics stats={stats} />
          {statusData.length > 0 && <AppointmentStatusChart statusData={statusData} />}
        </>
      ) : (
        Object.keys(summary).length > 0 && <UserSummary summary={summary} />
      )}

      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin">
            <MdDashboard size={32} className="text-blue-600" />
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
