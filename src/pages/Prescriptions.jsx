import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import FormField from '../components/FormField';
import SelectField from '../components/SelectField';
import ErrorToast, { getErrorMessage } from '../components/ErrorToast';

const emptyForm = { appointmentId: '', medication: '', dosage: '', instructions: '' };

const Prescriptions = () => {
  const { user } = useContext(AuthContext);
  const role = user?.role;
  const isAdmin = role === 'ROLE_ADMIN';
  const isDoctor = role === 'ROLE_DOCTOR';

  const canAdd = isAdmin || isDoctor;
  const canEditDelete = isAdmin;

  const [records, setRecords] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [recordsRes, appointmentsRes, doctorsRes] = await Promise.all([
        api.get('/prescriptions'),
        api.get('/appointments').catch(() => ({ data: [] })),
        api.get('/doctors').catch(() => ({ data: [] }))
      ]);

      const loadedAppts = appointmentsRes.data || [];
      const loadedDoctors = doctorsRes.data || [];
      
      let visibleAppts = loadedAppts;
      let allPrescriptions = recordsRes.data || [];

      if (isDoctor) {
        const myDoc = loadedDoctors.find(d => d.userId === user?.userId);
        if (myDoc) {
          const myApptRes = await api.get(`/appointments/doctor/${myDoc.doctorId}`).catch(() => ({ data: [] }));
          visibleAppts = (myApptRes.data || []).filter(a => a.status === 'CONFIRMED' || a.status === 'COMPLETED');
          const myApptIds = new Set(visibleAppts.map(a => a.id));
          allPrescriptions = allPrescriptions.filter(p => myApptIds.has(p.appointmentId));
        }
      }

      setAppointments(visibleAppts);
      setRecords(allPrescriptions);
      setFiltered(allPrescriptions);
    } catch (e) {
      setErrorMsg(getErrorMessage(e, 'Failed to load prescriptions.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInitialData(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(records.filter(r =>
      r.medication?.toLowerCase().includes(q) ||
      r.patientName?.toLowerCase().includes(q) ||
      r.doctorName?.toLowerCase().includes(q)
    ));
  }, [search, records]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this prescription?')) return;
    try {
      await api.delete(`/prescriptions/${id}`);
      setSuccessMsg('Prescription deleted.');
      fetchInitialData();
    } catch (err) {
      setErrorMsg(getErrorMessage(err, 'Failed to delete prescription.'));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    const payload = { ...form, appointmentId: Number(form.appointmentId) };
    try {
      if (editingId) {
        await api.put(`/prescriptions/${editingId}`, payload);
        setSuccessMsg('Prescription updated.');
      } else {
        await api.post('/prescriptions', payload);
        setSuccessMsg('Prescription added.');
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
    {
      label: 'Appointment Info',
      render: (item) => {
        const dateStr = item.appointmentDate ? new Date(item.appointmentDate).toLocaleDateString() : '';
        return `Appt #${item.appointmentId} - ${item.patientName || 'Patient'} with Dr. ${item.doctorName || 'Doctor'} (${dateStr})`;
      }
    },
    { label: 'Medication', render: (item) => <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-100 text-teal-700">{item.medication}</span> },
    { label: 'Dosage', key: 'dosage' },
    { label: 'Instructions', key: 'instructions' }
  ];

  const renderActions = (item) => (
    <div className="flex justify-end gap-2">
      <button onClick={() => {
        setEditingId(item.id);
        setForm({ appointmentId: item.appointmentId || '', medication: item.medication || '', dosage: item.dosage || '', instructions: item.instructions || '' });
        setModalOpen(true);
      }} className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm">Edit</button>
      <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:text-red-700 font-semibold text-sm">Delete</button>
    </div>
  );

  return (
    <div>
      <ErrorToast message={errorMsg} type="error" onClose={() => setErrorMsg('')} />
      <ErrorToast message={successMsg} type="success" onClose={() => setSuccessMsg('')} />

      <PageHeader
        title="Prescriptions"
        subtitle={isAdmin ? 'All prescriptions in the system.' : isDoctor ? 'Prescriptions you have written.' : 'Your prescriptions.'}
        actionText={canAdd ? '+ Write Prescription' : null}
        onActionClick={() => { setEditingId(null); setForm(emptyForm); setModalOpen(true); }}
      />

      <DataTable
        headers={tableHeaders}
        items={filtered}
        loading={loading}
        searchPlaceholder="Search by medication or patient/doctor name..."
        searchValue={search}
        onSearchChange={setSearch}
        actions={canEditDelete ? renderActions : null}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Prescription' : 'Write Prescription'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <SelectField
            label="Appointment"
            id="appointment"
            value={form.appointmentId}
            onChange={e => setForm({ ...form, appointmentId: e.target.value })}
            options={appointments.map(a => {
              const pName = a.patientName || `Patient #${a.patientId}`;
              const dName = a.doctorName || `Doctor #${a.doctorId}`;
              const dateStr = a.appointmentDate ? new Date(a.appointmentDate).toLocaleDateString() : '';
              return { label: `Appt #${a.id} - ${pName} with Dr. ${dName} (${dateStr})`, value: a.id };
            })}
            required
            emptyOptionText="Select Appointment"
          />

          <FormField
            label="Medication"
            id="medication"
            value={form.medication}
            placeholder="e.g. Amoxicillin 500mg"
            onChange={e => setForm({ ...form, medication: e.target.value })}
            required
            minLength={2}
            maxLength={255}
            pattern="(?=.*[A-Za-z]).+"
            title="Medication must contain at least one letter."
          />

          <FormField
            label="Dosage"
            id="dosage"
            value={form.dosage}
            placeholder="e.g. 1 tablet twice a day"
            onChange={e => setForm({ ...form, dosage: e.target.value })}
            required
            maxLength={255}
            pattern="(?=.*[A-Za-z]).+"
            title="Dosage must contain at least one letter."
          />

          <FormField
            label="Instructions"
            id="instructions"
            type="textarea"
            value={form.instructions}
            placeholder="e.g. Take after meals"
            onChange={e => setForm({ ...form, instructions: e.target.value })}
            maxLength={2000}
            lettersAndSpacesOnly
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

export default Prescriptions;
