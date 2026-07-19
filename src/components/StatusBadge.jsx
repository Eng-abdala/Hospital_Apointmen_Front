import React from 'react';

const StatusBadge = ({ value, type = 'status' }) => {
  if (!value) return <span>—</span>;

  let classes = 'px-2 py-1 rounded text-xs font-semibold';
  const val = value.toUpperCase();

  if (type === 'status') {
    classes = 'px-2.5 py-1 rounded-full text-xs font-semibold';
    if (val === 'COMPLETED' || val === 'ACCEPTED' || val === 'CONFIRMED') {
      classes += ' bg-green-100 text-green-700';
    } else if (val === 'CANCELLED' || val === 'REJECTED') {
      classes += ' bg-red-100 text-red-700';
    } else {
      classes += ' bg-blue-100 text-blue-700'; // SCHEDULED, PENDING etc.
    }
  } else if (type === 'gender') {
    classes = 'px-2 py-0.5 rounded-full text-xs font-semibold';
    if (val === 'FEMALE') {
      classes += ' bg-pink-100 text-pink-700';
    } else {
      classes += ' bg-sky-100 text-sky-700';
    }
  } else if (type === 'role') {
    classes = 'px-2 py-0.5 rounded text-xs font-semibold';
    if (val === 'ROLE_ADMIN' || val === 'ADMIN') {
      classes += ' bg-red-100 text-red-700';
    } else if (val === 'ROLE_DOCTOR' || val === 'DOCTOR') {
      classes += ' bg-blue-100 text-blue-700';
    } else {
      classes += ' bg-green-100 text-green-700'; // Patients
    }
  }

  return <span className={classes}>{value}</span>;
};

export default StatusBadge;
