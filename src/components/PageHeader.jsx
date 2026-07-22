import React from 'react';

// One simple header for every page. Optional props keep each page's design flexible.
const PageHeader = ({ title, subtitle, actionText, onActionClick, icon: Icon }) => {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        {Icon && <Icon size={32} className="text-blue-600" />}
        <div>
          <h2 className="text-3xl font-bold text-gray-800">{title}</h2>
          {subtitle && <p className="text-gray-500 text-sm mt-1">{subtitle}</p>}
        </div>
      </div>
      {actionText && onActionClick && (
        <button
          onClick={onActionClick}
          className="bg-[#4f46e5] text-white px-5 py-2 rounded-lg hover:bg-[#4338ca] transition font-medium"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

export default PageHeader;
