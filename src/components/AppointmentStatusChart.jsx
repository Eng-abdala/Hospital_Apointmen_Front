import React from 'react';

const AppointmentStatusChart = ({ statusData }) => {
  const totalAppointments = statusData.reduce((acc, curr) => acc + curr.count, 0);

  const statusColors = {
    SCHEDULED: { color: 'bg-blue-500', badge: 'bg-blue-100 text-blue-700' },
    COMPLETED: { color: 'bg-green-500', badge: 'bg-green-100 text-green-700' },
    CANCELLED: { color: 'bg-red-500', badge: 'bg-red-100 text-red-700' },
    CONFIRMED: { color: 'bg-purple-500', badge: 'bg-purple-100 text-purple-700' },
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
      <h3 className="text-lg font-bold text-gray-800 mb-6">Appointment Status Breakdown</h3>
      
      <div className="space-y-6">
        {statusData.map((status) => {
          const percentage = totalAppointments === 0 ? 0 : Math.round((status.count / totalAppointments) * 100);
          const colors = statusColors[status.label] || { color: 'bg-gray-500', badge: 'bg-gray-100 text-gray-700' };
          
          return (
            <div key={status.label} className="flex items-center gap-4">
              <div className="w-32 flex-shrink-0">
                <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${colors.badge}`}>
                  {status.label}
                </span>
              </div>
              
              <div className="flex-1">
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${colors.color} rounded-full transition-all duration-500`} 
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
              
              <div className="w-20 text-right">
                <p className="font-bold text-gray-800">{status.count}</p>
                <p className="text-xs text-gray-500">{percentage}%</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AppointmentStatusChart;
