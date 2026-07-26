import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import FormField from '../components/FormField';
import SelectField from '../components/SelectField';
import ErrorToast, { getErrorMessage } from '../components/ErrorToast';

const emptyForm = { patientId: '', condition: '', diagnosedDate: '', notes: '' };

const MedicalHistory = () => {
  const { user } = useContext(AuthContext);
  const role = user?.role;
  const isAdmin = role === 'ROLE_ADMIN';
  const isDoctor = role === 'ROLE_DOCTOR';

  const canAdd = isAdmin || isDoctor;
  const canEditDelete = isAdmin;

  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [doctorPatients, setDoctorPatients] = useState([]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [recordsRes, patientsRes, doctorsRes] = await Promise.all([
        api.get('/medical-history'),
        api.get('/patients').catch(() => ({ data: [] })),
        api.get('/doctors').catch(() => ({ data: [] }))
      ]);

      const loadedPatients = patientsRes.data || [];
      setPatients(loadedPatients);

      let allRecords = recordsRes.data || [];

      if (isDoctor) {
        const myDoc = (doctorsRes.data || []).find(d => d.userId === user?.userId);
        if (myDoc) {
          const apptRes = await api.get(`/appointments/doctor/${myDoc.doctorId}`).catch(() => ({ data: [] }));
          const myPatientIds = [...new Set((apptRes.data || [])
            .filter(a => a.status === 'CONFIRMED' || a.status === 'COMPLETED')
            .map(a => a.patientId))];
          
          const myPatients = loadedPatients.filter(p => myPatientIds.includes(p.patientId));
          setDoctorPatients(myPatients);
          
          allRecords = allRecords.filter(r => myPatientIds.includes(r.patientId));
        }
      } else {
        setDoctorPatients(loadedPatients);
      }

      setRecords(allRecords);
      setFiltered(allRecords);
    } catch (e) {
      setErrorMsg(getErrorMessage(e, 'Failed to load medical history.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInitialData(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(records.filter(r =>
      r.condition?.toLowerCase().includes(q) ||
      r.patientName?.toLowerCase().includes(q)
    ));
  }, [search, records]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await api.delete(`/medical-history/${id}`);
      setSuccessMsg('Medical record deleted.');
      fetchInitialData();
    } catch (err) {
      setErrorMsg(getErrorMessage(err, 'Failed to delete record.'));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    const payload = { ...form, patientId: Number(form.patientId) };
    try {
      if (editingId) {
        await api.put(`/medical-history/${editingId}`, payload);
        setSuccessMsg('Medical record updated.');
      } else {
        await api.post('/medical-history', payload);
        setSuccessMsg('Medical record added.');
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
    { label: 'Patient Name', key: 'patientName' },
    { label: 'Condition', render: (item) => <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">{item.condition}</span> },
    { label: 'Diagnosed Date', key: 'diagnosedDate' },
    { label: 'Notes', key: 'notes' }
  ];

  const renderActions = (item) => (
    <div className="flex justify-end gap-2">
      <button onClick={() => {
        setEditingId(item.id);
        setForm({ patientId: item.patientId || '', condition: item.condition || '', diagnosedDate: item.diagnosedDate?.slice(0, 10) || '', notes: item.notes || '' });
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
        title="Medical History"
        subtitle={isAdmin ? 'All patient medical records.' : isDoctor ? 'Records for your patients.' : 'Your medical history.'}
        actionText={canAdd ? '+ Add Record' : null}
        onActionClick={() => { setEditingId(null); setForm(emptyForm); setModalOpen(true); }}
      />

      <DataTable
        headers={tableHeaders}
        items={filtered}
        loading={loading}
        searchPlaceholder="Search by condition or patient name..."
        searchValue={search}
        onSearchChange={setSearch}
        actions={canEditDelete ? renderActions : null}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Record' : 'Add Medical Record'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <SelectField
            label="Patient"
            id="patientId"
            value={form.patientId}
            onChange={e => setForm({ ...form, patientId: e.target.value })}
            options={(isDoctor ? doctorPatients : patients).map(p => ({ label: `${p.fullName} (ID: ${p.patientId})`, value: p.patientId }))}
            required
            emptyOptionText="Select Patient"
          />

          <FormField
            label="Condition"
            id="condition"
            value={form.condition}
            placeholder="e.g. Hypertension"
            onChange={e => setForm({ ...form, condition: e.target.value })}
            required
            minLength={3}
            maxLength={255}
            pattern="(?=.*[A-Za-z]).+"
            title="Condition must contain at least one letter."
          />

          <FormField
            label="Diagnosed Date"
            id="diagnosedDate"
            type="date"
            value={form.diagnosedDate}
            onChange={e => setForm({ ...form, diagnosedDate: e.target.value })}
            required
          />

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

export default MedicalHistory;
