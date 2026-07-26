import React from 'react';

const FormField = ({ label, id, type = 'text', value, onChange, required = false, placeholder = '', minLength, maxLength, min, max, step, rows, pattern, title, inputMode, numericOnly = false, lettersAndSpacesOnly = false }) => {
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
          onChange={event => {
            if (lettersAndSpacesOnly) event.target.value = event.target.value.replace(/[^A-Za-z ]/g, '');
            onChange(event);
          }}
          required={required}
          placeholder={placeholder}
          maxLength={maxLength}
        />
      ) : (
        <input
          id={id}
          type={type}
          className={inputClass}
          value={value}
          onChange={event => {
            if (numericOnly) event.target.value = event.target.value.replace(/\D/g, '').slice(0, maxLength);
            if (lettersAndSpacesOnly) event.target.value = event.target.value.replace(/[^A-Za-z ]/g, '');
            onChange(event);
          }}
          required={required}
          placeholder={placeholder}
          minLength={minLength}
          maxLength={maxLength}
          min={min}
          max={max}
          step={step}
          pattern={pattern}
          title={title}
          inputMode={inputMode}
        />
      )}
    </div>
  );
};

export default FormField;
