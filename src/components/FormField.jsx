import React from 'react';

const FormField = ({ label, id, type = 'text', value, onChange, required = false, placeholder = '', minLength, min, max, step, rows, pattern, title }) => {
  const inputClass = "w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400";
  
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor={id}>
        {label}
      </label>
      {type === 'textarea' ? (
        <textarea
          id={id}
          rows={rows || 3}
          className={inputClass}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
        />
      ) : (
        <input
          id={id}
          type={type}
          className={inputClass}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          minLength={minLength}
          min={min}
          max={max}
          step={step}
          pattern={pattern}
          title={title}
        />
      )}
    </div>
  );
};

export default FormField;
