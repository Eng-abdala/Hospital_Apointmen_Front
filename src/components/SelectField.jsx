import React from 'react';

const SelectField = ({ label, id, value, onChange, required = false, options = [], emptyOptionText = 'Select option' }) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        value={value}
        onChange={onChange}
        required={required}
      >
        <option value="">{emptyOptionText}</option>
        {options.map((opt, i) => (
          <option key={opt.value || opt.id || i} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default SelectField;
