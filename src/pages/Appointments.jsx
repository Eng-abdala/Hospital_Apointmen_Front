import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import FormField from '../components/FormField';
import SelectField from '../components/SelectField';
import StatusBadge from '../components/StatusBadge';
import ErrorToast, { getErrorMessage } from '../components/ErrorToast';

const emptyForm = { patientId: '', doctorId: '', appointmentDate: '', status: 'SCHEDULED', notes: '' };

const Appointments = () => {
  const { user } = useContext(AuthContext);
  const role = user?.role;
  const isAdmin = role === 'ROLE_ADMIN';
  const isDoctor = role === 'ROLE_DOCTOR';
  const isPatient = role === 'ROLE_PATIENT';
  const canUpdateStatus = isAdmin || isDoctor;

  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [myDoctorId, setMyDoctorId] = useState(null);
  const [myPatientId, setMyPatientId] = useState(null);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [patientsRes, doctorsRes] = await Promise.all([
        api.get('/patients').catch(() => ({ data: [] })),
        api.get('/doctors').catch(() => ({ data: [] })),
      ]);

      const loadedPatients = patientsRes.data || [];
      const loadedDoctors = doctorsRes.data || [];
      setPatients(loadedPatients);
      setDoctors(loadedDoctors);

      const docProfile = loadedDoctors.find(d => d.userId === user?.userId);
      const patProfile = loadedPatients.find(p => p.userId === user?.userId);
      const resolvedDoctorId = docProfile?.doctorId || null;
      const resolvedPatientId = patProfile?.patientId || null;
      setMyDoctorId(resolvedDoctorId);
      setMyPatientId(resolvedPatientId);

      let apptRes;
      if (isDoctor && resolvedDoctorId) {
        apptRes = await api.get(`/appointments/doctor/${resolvedDoctorId}`);
      } else if (isPatient && resolvedPatientId) {
        apptRes = await api.get(`/appointments/patient/${resolvedPatientId}`);
      } else {
        apptRes = await api.get('/appointments');
      }
      
      setAppointments(apptRes.data || []);
      setFiltered(apptRes.data || []);
    } catch (e) {
      setErrorMsg(getErrorMessage(e, 'Failed to load appointments.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInitialData(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(appointments.filter(a =>
      a.patientName?.toLowerCase().includes(q) ||
      a.doctorName?.toLowerCase().includes(q) ||
      a.status?.toLowerCase().includes(q) ||
      a.notes?.toLowerCase().includes(q)
    ));
  }, [search, appointments]);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, null, { params: { status } });
      setSuccessMsg(`Appointment status updated to ${status}.`);
      fetchInitialData();
    } catch (err) {
      setErrorMsg(getErrorMessage(err, 'Failed to update status.'));
    }
  };

  const handleDelete = async (id, isPatientCancellation = false) => {
    if (!window.confirm(isPatientCancellation ? 'Cancel this appointment? This cannot be undone.' : 'Delete this appointment?')) return;
    try {
      await api.delete(isPatientCancellation ? `/appointments/${id}/patient` : `/appointments/${id}`);
      setSuccessMsg(isPatientCancellation ? 'Appointment cancelled.' : 'Appointment deleted.');
      fetchInitialData();
    } catch (err) {
      setErrorMsg(getErrorMessage(err, 'Failed to delete appointment.'));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    const payload = {
      ...form,
      patientId: isPatient ? myPatientId : Number(form.patientId),
      doctorId: Number(form.doctorId),
      status: isPatient ? 'SCHEDULED' : form.status
    };
    try {
      if (editingId) {
        await api.put(isPatient ? `/appointments/${editingId}/patient` : `/appointments/${editingId}`, payload);
        setSuccessMsg('Appointment updated.');
      } else {
        await api.post('/appointments', payload);
        setSuccessMsg('Appointment booked.');
      }
      setModalOpen(false);
      fetchInitialData();
    } catch (err) {
      setErrorMsg(getErrorMessage(err, 'Failed to save.'));
    } finally {
      setSubmitting(false);
    }
  };

  const tableHeaders = [
    { label: 'ID', key: 'id' },
    { label: 'Patient', key: 'patientName' },
    { label: 'Doctor', key: 'doctorName' },
    { label: 'Date & Time', render: (item) => item.appointmentDate ? new Date(item.appointmentDate).toLocaleString() : 'N/A' },
    { label: 'Status', render: (item) => <StatusBadge value={item.status} type="status" /> },
    { label: 'Notes', key: 'notes' }
  ];

  const renderActions = (item) => (
    <div className="flex justify-end gap-2">
      {canUpdateStatus && (
        <select
          aria-label={`Update appointment ${item.id} status`}
          value={item.status}
          onChange={(e) => handleUpdateStatus(item.id, e.target.value)}
          className="rounded border border-gray-300 bg-white px-2 py-1 text-xs font-semibold text-gray-700"
        >
          <option value="SCHEDULED">Scheduled</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      )}
      {isDoctor && item.status === 'SCHEDULED' && (
        <>
          <button onClick={() => handleUpdateStatus(item.id, 'CONFIRMED')} className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded text-xs font-semibold transition">Accept</button>
          <button onClick={() => handleUpdateStatus(item.id, 'CANCELLED')} className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-xs font-semibold transition">Reject</button>
        </>
      )}
      {isAdmin && (
        <>
          <button onClick={() => {
            setEditingId(item.id);
            setForm({ patientId: item.patientId || '', doctorId: item.doctorId || '', appointmentDate: item.appointmentDate?.slice(0, 16) || '', status: item.status || 'SCHEDULED', notes: item.notes || '' });
            setModalOpen(true);
          }} className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm">Edit</button>
          <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:text-red-700 font-semibold text-sm">Delete</button>
        </>
      )}
      {isPatient && item.status === 'SCHEDULED' && (
        <>
          <button onClick={() => {
            setEditingId(item.id);
            setForm({ patientId: item.patientId || '', doctorId: item.doctorId || '', appointmentDate: item.appointmentDate?.slice(0, 16) || '', status: 'SCHEDULED', notes: item.notes || '' });
            setModalOpen(true);
          }} className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm">Edit</button>
          <button onClick={() => handleDelete(item.id, true)} className="text-red-500 hover:text-red-700 font-semibold text-sm">Cancel</button>
        </>
      )}
    </div>
  );

  return (
    <div>
      <ErrorToast message={errorMsg} type="error" onClose={() => setErrorMsg('')} />
      <ErrorToast message={successMsg} type="success" onClose={() => setSuccessMsg('')} />

      <PageHeader
        title="Appointments"
        subtitle={isAdmin ? 'All appointments in the system.' : isDoctor ? 'Appointments assigned to you.' : 'Your booked appointments.'}
        actionText={isAdmin || isPatient ? '+ Book Appointment' : null}
        onActionClick={() => {
          if (isPatient && !myPatientId) {
            setErrorMsg('No patient profile associated with your user account. Please contact an admin.');
            return;
          }
          setEditingId(null);
          setForm({ ...emptyForm, patientId: isPatient ? myPatientId : '' });
          setModalOpen(true);
        }}
      />

      <DataTable
        headers={tableHeaders}
        items={filtered}
        loading={loading}
        searchPlaceholder="Search by patient, doctor, status..."
        searchValue={search}
        onSearchChange={setSearch}
        actions={renderActions}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Appointment' : 'Book Appointment'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {isPatient ? (
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 text-sm text-indigo-700 font-medium">
              Booking for: {patients.find(p => p.patientId === myPatientId)?.fullName || user?.username}
            </div>
          ) : (
            <SelectField
              label="Patient"
              id="patient"
              value={form.patientId}
              onChange={e => setForm({ ...form, patientId: e.target.value })}
              options={patients.map(p => ({ label: `${p.fullName} (ID: ${p.patientId})`, value: p.patientId }))}
              required
            />
          )}

          <SelectField
            label="Doctor"
            id="doctor"
            value={form.doctorId}
            onChange={e => setForm({ ...form, doctorId: e.target.value })}
            options={doctors.map(d => ({ label: `${d.fullName} (ID: ${d.doctorId})`, value: d.doctorId }))}
            required
          />

          <FormField
            label="Appointment Date & Time"
            id="datetime"
            type="datetime-local"
            value={form.appointmentDate}
            onChange={e => setForm({ ...form, appointmentDate: e.target.value })}
            min={new Date().toISOString().slice(0, 16)}
            required
          />

          {!isPatient && (
            <SelectField
              label="Status"
              id="status"
              value={form.status}
              onChange={e => setForm({ ...form, status: e.target.value })}
              options={[
                { label: 'Scheduled', value: 'SCHEDULED' },
                { label: 'Confirmed', value: 'CONFIRMED' },
                { label: 'Cancelled', value: 'CANCELLED' },
                { label: 'Completed', value: 'COMPLETED' }
              ]}
              required
            />
          )}

          <FormField
            label="Notes"
            id="notes"
            type="textarea"
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
          />

          <div className="flex justify-end space-x-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border text-gray-600 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2 rounded-lg bg-[#4f46e5] text-white hover:bg-[#4338ca] disabled:opacity-50">
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Appointments;
