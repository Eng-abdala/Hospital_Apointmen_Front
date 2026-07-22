import React from 'react';
import StatCard from './StatCard';
import { MdBusiness, MdLocalHospital, MdMedicalServices, MdCalendarToday } from 'react-icons/md';

const AdminStatistics = ({ stats }) => {
  const statsData = [
    { title: 'Specializations', value: stats.specializations, icon: MdBusiness, color: 'purple' },
    { title: 'Patients', value: stats.patients, icon: MdLocalHospital, color: 'blue' },
    { title: 'Doctors', value: stats.doctors, icon: MdMedicalServices, color: 'yellow' },
    { title: 'Appointments', value: stats.appointments, icon: MdCalendarToday, color: 'green' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statsData.map((stat) => (
        <StatCard 
          key={stat.title}
          title={stat.title}
          value={stat.value}
          icon={stat.icon}
          color={stat.color}
        />
      ))}
    </div>
  );
};

export default AdminStatistics;
