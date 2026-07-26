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

const emptyForm = { userId: '', username: '', email: '', password: '', fullName: '', dateOfBirth: '', phone: '', address: '', gender: 'MALE' };

const Patients = () => {
  const { user } = useContext(AuthContext);
  const isAdmin = user?.role === 'ROLE_ADMIN';

  const [patients, setPatients] = useState([]);
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [userMode, setUserMode] = useState('new'); // 'new' or 'existing'
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [patientsRes, usersRes] = await Promise.all([
        api.get('/patients'),
        api.get('/users').catch(() => ({ data: [] }))
      ]);

      setPatients(patientsRes.data || []);
      setFiltered(patientsRes.data || []);
      setUsers(usersRes.data || []);
    } catch (e) {
      setErrorMsg(getErrorMessage(e, 'Failed to load patients.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInitialData(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(patients.filter(p =>
      p.fullName?.toLowerCase().includes(q) ||
      p.username?.toLowerCase().includes(q) ||
      p.phone?.toLowerCase().includes(q)
    ));
  }, [search, patients]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this patient?')) return;
    try {
      await api.delete(`/patients/${id}`);
      setSuccessMsg('Patient record deleted.');
      fetchInitialData();
    } catch (err) {
      setErrorMsg(getErrorMessage(err, 'Failed to delete patient.'));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    const payload = {
      ...form,
      userId: userMode === 'existing' && form.userId ? Number(form.userId) : null
    };

    if (userMode === 'new' && !editingId) {
      delete payload.userId;
    } else {
      delete payload.username;
      delete payload.email;
      delete payload.password;
    }

    try {
      if (editingId) {
        await api.put(`/patients/${editingId}`, payload);
        setSuccessMsg('Patient profile updated.');
      } else {
        await api.post('/patients', payload);
        setSuccessMsg('Patient registered successfully.');
      }
      setModalOpen(false);
      fetchInitialData();
    } catch (err) {
      setErrorMsg(getErrorMessage(err, 'Failed to save patient.'));
    } finally {
      setSubmitting(false);
    }
  };

  const tableHeaders = [
    { label: 'ID', key: 'patientId' },
    { label: 'Full Name', key: 'fullName' },
    { label: 'User (Username)', render: (item) => item.username ? `${item.username} (ID: ${item.userId})` : `ID: ${item.userId}` },
    { label: 'Date of Birth', key: 'dateOfBirth' },
    { label: 'Phone', key: 'phone' },
    { label: 'Gender', render: (item) => <StatusBadge value={item.gender} type="gender" /> },
    { label: 'Address', key: 'address' }
  ];

  const renderActions = (item) => (
    <div className="flex justify-end gap-2">
      <button onClick={() => {
        setEditingId(item.patientId);
        setUserMode('existing');
        setForm({ userId: item.userId || '', username: '', email: '', password: '', fullName: item.fullName || '', dateOfBirth: item.dateOfBirth || '', phone: item.phone || '', address: item.address || '', gender: item.gender || 'MALE' });
        setModalOpen(true);
      }} className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm">Edit</button>
      <button onClick={() => handleDelete(item.patientId)} className="text-red-500 hover:text-red-700 font-semibold text-sm">Delete</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 -m-8 px-4 py-6 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <ErrorToast message={errorMsg} type="error" onClose={() => setErrorMsg('')} />
        <ErrorToast message={successMsg} type="success" onClose={() => setSuccessMsg('')} />

      <PageHeader
        title="Patients"
        subtitle={isAdmin ? 'Manage all patients.' : 'View patient records.'}
        actionText={isAdmin ? '+ Add Patient' : null}
        onActionClick={() => { setEditingId(null); setUserMode('new'); setForm(emptyForm); setModalOpen(true); }}
      />

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <DataTable
          headers={tableHeaders}
          items={filtered}
          loading={loading}
          searchPlaceholder="Search by name, username or phone..."
          searchValue={search}
          onSearchChange={setSearch}
          actions={isAdmin ? renderActions : null}
        />
      </div>

      <Modal size="lg" isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Patient' : 'Add Patient'}>
        <form onSubmit={handleSubmit} className="space-y-4">

          {!editingId && (
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Linked User Account</label>
              <div className="flex gap-4">
                <label className="flex items-center text-sm font-medium text-gray-700 cursor-pointer">
                  <input type="radio" checked={userMode === 'new'} onChange={() => setUserMode('new')} className="mr-2 text-indigo-600 focus:ring-indigo-400" />
                  Register New Account
                </label>
                <label className="flex items-center text-sm font-medium text-gray-700 cursor-pointer">
                  <input type="radio" checked={userMode === 'existing'} onChange={() => setUserMode('existing')} className="mr-2 text-indigo-600 focus:ring-indigo-400" />
                  Link Existing User
                </label>
              </div>
            </div>
          )}

          {userMode === 'new' && !editingId && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-indigo-50 p-3 rounded-lg border border-indigo-100">
              <FormField
                label="Username"
                id="username"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                required
                minLength={3}
                maxLength={50}
                pattern="[A-Za-z][A-Za-z0-9_]{2,49}"
                title="Start with a letter; use only letters, numbers, and underscores."
              />
              <FormField
                label="Email"
                id="email"
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
              <FormField
                label="Password (8+ characters, Aa1 required)"
                id="password"
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
                minLength={8}
                pattern="(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}"
                title="Use at least 8 characters, including one uppercase letter, one lowercase letter, and one number."
              />
            </div>
          )}

          {userMode === 'existing' && !editingId && (
            <SelectField
              label="Select Existing User"
              id="userId"
              value={form.userId}
              onChange={e => setForm({ ...form, userId: e.target.value })}
              options={users.filter(u => u.role === 'ROLE_PATIENT').map(u => ({ label: `${u.username} (ID: ${u.id})`, value: u.id }))}
              required
              emptyOptionText="Select User Account"
            />
          )}

          <FormField
            label="Full Name"
            id="fullName"
            value={form.fullName}
            onChange={e => setForm({ ...form, fullName: e.target.value })}
            required
            minLength={3}
            maxLength={100}
            pattern="[A-Za-z][A-Za-z .'-]{2,99}"
            title="Use letters, spaces, periods, apostrophes, or hyphens only."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Date of Birth"
              id="dob"
              type="date"
              value={form.dateOfBirth}
              onChange={e => setForm({ ...form, dateOfBirth: e.target.value })}
              max={new Date().toISOString().split('T')[0]}
              required
            />

            <SelectField
              label="Gender"
              id="gender"
              value={form.gender}
              onChange={e => setForm({ ...form, gender: e.target.value })}
              options={[
                { label: 'Male', value: 'MALE' },
                { label: 'Female', value: 'FEMALE' }
              ]}
              required
            />
          </div>

          <FormField
            label="Phone"
            id="phone"
            type="tel"
            value={form.phone}
            onChange={e => setForm({ ...form, phone: e.target.value })}
            required
            maxLength={10}
            pattern="[0-9]{10}"
            title="Enter exactly 10 digits."
            inputMode="numeric"
            numericOnly
          />

          <FormField
            label="Address"
            id="address"
            value={form.address}
            onChange={e => setForm({ ...form, address: e.target.value })}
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
    </div>
  );
};

export default Patients;
