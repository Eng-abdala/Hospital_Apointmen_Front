import React from 'react';
import StatCard from './StatCard';
import { MdTrendingUp } from 'react-icons/md';

const UserSummary = ({ summary }) => {
  const colors = ['blue', 'green', 'purple', 'red', 'yellow'];
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Object.entries(summary).map(([label, count], index) => (
        <StatCard
          key={label}
          title={label.replace(/([A-Z])/g, ' $1').replace(/^./, text => text.toUpperCase())}
          value={count}
          icon={MdTrendingUp}
          color={colors[index % colors.length]}
        />
      ))}
    </div>
  );
};

export default UserSummary;
