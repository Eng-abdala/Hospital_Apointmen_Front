import React, { useEffect, useState } from 'react';

/**
 * Dismissable error/success toast that auto-disappears after `duration` ms.
 * Usage: <ErrorToast message="Something went wrong" onClose={() => setError('')} />
 */
const ErrorToast = ({ message, type = 'error', onClose, duration = 5000 }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!message) return;
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      if (onClose) onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration]);

  if (!message || !visible) return null;

  const styles = {
    error: {
      bg: 'bg-red-50',
      border: 'border-red-300',
      text: 'text-red-800',
      icon: '✕',
      iconBg: 'bg-red-100 text-red-600',
    },
    success: {
      bg: 'bg-green-50',
      border: 'border-green-300',
      text: 'text-green-800',
      icon: '✓',
      iconBg: 'bg-green-100 text-green-600',
    },
    warning: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-300',
      text: 'text-yellow-800',
      icon: '!',
      iconBg: 'bg-yellow-100 text-yellow-600',
    },
  };

  const s = styles[type] || styles.error;

  return (
    <div
      className={`flex items-start gap-3 p-4 mb-4 rounded-lg border ${s.bg} ${s.border} animate-fade-in`}
      role="alert"
    >
      <span className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm ${s.iconBg}`}>
        {s.icon}
      </span>
      <p className={`flex-1 text-sm font-medium ${s.text}`} style={{ whiteSpace: 'pre-line' }}>{message}</p>
      <button
        onClick={() => { setVisible(false); if (onClose) onClose(); }}
        className={`flex-shrink-0 ${s.text} hover:opacity-70 text-lg leading-none`}
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
};

export default ErrorToast;

/**
 * Extract a human-friendly error message from an Axios error response.
 */
export function getErrorMessage(err, fallback = 'An unexpected error occurred.') {
  if (!err) return fallback;
  const data = err.response?.data;
  if (!data) {
    if (err.message) return err.message;
    return fallback;
  }
  // Spring Boot typically sends { message: "..." } or { error: "...", status: ... }
  if (typeof data === 'string') return data;
  if (data.message) return data.message;
  if (data.error) return `${data.error}${data.status ? ` (${data.status})` : ''}`;
  if (data.errors && Array.isArray(data.errors)) return data.errors.join(', ');
  
  // If data is an object containing validation field errors (e.g. { fullName: 'required', password: 'Too short' })
  if (typeof data === 'object' && !Array.isArray(data)) {
    const errorList = Object.entries(data)
      .filter(([key]) => key !== 'timestamp' && key !== 'status')
      .map(([key, val]) => `• ${val}`);   // show only the message, not the field name
    if (errorList.length > 0) return errorList.join('\n');
  }
  
  return fallback;
}
