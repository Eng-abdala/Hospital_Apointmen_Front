import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import FormField from '../components/FormField';
import ErrorToast, { getErrorMessage } from '../components/ErrorToast';

const emptyForm = { name: '', description: '' };

const Specializations = () => {
  const { user } = useContext(AuthContext);
  const isAdmin = user?.role === 'ROLE_ADMIN';

  const [specializations, setSpecializations] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchSpecializations = async () => {
    setLoading(true);
    try {
      const res = await api.get('/specializations');
      setSpecializations(res.data || []);
      setFiltered(res.data || []);
    } catch (e) {
      setErrorMsg(getErrorMessage(e, 'Failed to load specializations.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSpecializations(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(specializations.filter(s =>
      s.name?.toLowerCase().includes(q) ||
      s.description?.toLowerCase().includes(q)
    ));
  }, [search, specializations]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this specialization?')) return;
    try {
      await api.delete(`/specializations/${id}`);
      setSuccessMsg('Specialization deleted.');
      fetchSpecializations();
    } catch (err) {
      setErrorMsg(getErrorMessage(err, 'Failed to delete specialization.'));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      if (editingId) {
        await api.put(`/specializations/${editingId}`, form);
        setSuccessMsg('Specialization updated.');
      } else {
        await api.post('/specializations', form);
        setSuccessMsg('Specialization created.');
      }
      setModalOpen(false);
      fetchSpecializations();
    } catch (err) {
      setErrorMsg(getErrorMessage(err, 'Failed to save specialization.'));
    } finally {
      setSubmitting(false);
    }
  };

  const tableHeaders = [
    { label: 'ID', key: 'id' },
    { label: 'Name', render: (item) => <span className="font-semibold text-gray-800">{item.name}</span> },
    { label: 'Description', key: 'description' }
  ];

  const renderActions = (item) => (
    <div className="flex justify-end gap-2">
      <button onClick={() => {
        setEditingId(item.id);
        setForm({ name: item.name || '', description: item.description || '' });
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
        title="Specializations"
        subtitle="Manage hospital specializations."
        actionText={isAdmin ? '+ Add Specialization' : null}
        onActionClick={() => { setEditingId(null); setForm(emptyForm); setModalOpen(true); }}
      />

      <DataTable
        headers={tableHeaders}
        items={filtered}
        loading={loading}
        searchPlaceholder="Search by name or description..."
        searchValue={search}
        onSearchChange={setSearch}
        actions={isAdmin ? renderActions : null}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Specialization' : 'Add Specialization'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Name"
            id="name"
            value={form.name}
            placeholder="e.g. Cardiology"
            onChange={e => setForm({ ...form, name: e.target.value })}
            required
            minLength={3}
            maxLength={100}
            pattern="[A-Za-z][A-Za-z &'\-]{2,99}"
            title="Use letters, spaces, apostrophes, hyphens, and ampersands only; numbers are not allowed."
          />

          <FormField
            label="Description"
            id="description"
            type="textarea"
            value={form.description}
            placeholder="Describe the department's specialties..."
            onChange={e => setForm({ ...form, description: e.target.value })}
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

export default Specializations;
