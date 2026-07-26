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

const emptyForm = { username: '', email: '', password: '', role: 'ROLE_PATIENT' };

const ManageUsers = () => {
  const { user } = useContext(AuthContext);
  const isAdmin = user?.role === 'ROLE_ADMIN';

  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      setUsers(res.data || []);
      setFiltered(res.data || []);
    } catch (e) {
      setErrorMsg(getErrorMessage(e, 'Failed to load users.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(users.filter(u =>
      u.username?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    ));
  }, [search, users]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      setSuccessMsg('User deleted successfully.');
      fetchUsers();
    } catch (err) {
      setErrorMsg(getErrorMessage(err, 'Failed to delete user.'));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      if (editingId) {
        await api.put(`/users/${editingId}`, form);
        setSuccessMsg('User updated successfully.');
      } else {
        await api.post('/users', form);
        setSuccessMsg('User created successfully.');
      }
      setModalOpen(false);
      fetchUsers();
    } catch (err) {
      setErrorMsg(getErrorMessage(err, 'Failed to save user.'));
    } finally {
      setSubmitting(false);
    }
  };

  const tableHeaders = [
    { label: 'ID', key: 'id' },
    { label: 'Username', key: 'username' },
    { label: 'Email', key: 'email' },
    { label: 'Role', render: (item) => <StatusBadge value={item.role} type="role" /> },
    { label: 'Created At', render: (item) => item.createdAt ? new Date(item.createdAt).toLocaleString() : 'N/A' }
  ];

  const renderActions = (item) => (
    <div className="flex justify-end gap-2">
      <button onClick={() => {
        setEditingId(item.id);
        setForm({ username: item.username || '', email: item.email || '', password: '', role: item.role || 'ROLE_PATIENT' });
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
        title="Users"
        subtitle="Manage hospital console users."
        actionText={isAdmin ? '+ Add User' : null}
        onActionClick={() => { setEditingId(null); setForm(emptyForm); setModalOpen(true); }}
      />

      <DataTable
        headers={tableHeaders}
        items={filtered}
        loading={loading}
        searchPlaceholder="Search by username, email or role..."
        searchValue={search}
        onSearchChange={setSearch}
        actions={isAdmin ? renderActions : null}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit User' : 'Add User'}>
        <form onSubmit={handleSubmit} className="space-y-4">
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
            label="Password (8+ characters, uppercase, lowercase, and number)"
            id="password"
            type="password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            minLength={8}
            pattern="(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}"
            title="Use at least 8 characters, including one uppercase letter, one lowercase letter, and one number."
            required
          />

          <SelectField
            label="Role"
            id="role"
            value={form.role}
            onChange={e => setForm({ ...form, role: e.target.value })}
            options={[
              { label: 'Patient', value: 'ROLE_PATIENT' },
              { label: 'Doctor', value: 'ROLE_DOCTOR' },
              { label: 'Admin', value: 'ROLE_ADMIN' }
            ]}
            required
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

export default ManageUsers;
