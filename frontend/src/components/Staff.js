import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Badge, Alert, Spinner, Modal, Form } from 'react-bootstrap';
import apiService from '../services/apiService';

const Staff = ({ user }) => {
  const [staff, setStaff] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', role: 'STAFF' });

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const [staffRes, adminRes] = await Promise.all([
        apiService.getStaff(),
        apiService.getAdmins()
      ]);
      setStaff(staffRes.data || []);
      setAdmins(adminRes.data || []);
      setLoading(false);
    } catch (e) {
      setError('Failed to fetch staff and admin users');
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setForm({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      role: user.role || 'STAFF',
    });
    setShowModal(true);
  };
  const handleNew = () => {
    setEditingUser(null);
    setForm({ firstName: '', lastName: '', email: '', role: 'STAFF' });
    setShowModal(true);
  };
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure? This cannot be undone.')) {
      try {
        await apiService.deleteUser(id);
        fetchUsers();
      } catch (e) {
        setError('Failed to delete user');
      }
    }
  };
  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await apiService.updateUser(editingUser.id, form);
      } else {
        await apiService.createUser ? apiService.createUser(form) : alert('User registration API not implemented');
      }
      setShowModal(false);
      fetchUsers();
    } catch (e) {
      setError('Failed to save user');
    }
  };
  if (user?.role !== 'ADMIN') {
    return <Alert variant="warning">You do not have permission to view this page.</Alert>;
  }
  if (loading) {
    return <div className="d-flex justify-content-center"><Spinner animation="border" /></div>;
  }
  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Staff & Admin Users</h1>
        <Button variant="primary" onClick={handleNew}>Add Staff/Admin</Button>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card className="mb-4">
        <Card.Header><b>Admins</b></Card.Header>
        <Card.Body>
          <Table striped hover responsive><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead><tbody>
            {admins.map(a => (
              <tr key={a.id}>
                <td>{a.firstName} {a.lastName}</td>
                <td>{a.email}</td>
                <td>{a.role}</td>
                <td>
                  <Button onClick={() => handleEdit(a)} variant="outline-primary" size="sm" className="me-2">Edit</Button>
                  <Button onClick={() => handleDelete(a.id)} variant="outline-danger" size="sm">Delete</Button>
                </td>
              </tr>))}
          </tbody></Table>
        </Card.Body>
      </Card>
      <Card>
        <Card.Header><b>Staff</b></Card.Header>
        <Card.Body>
          <Table striped hover responsive><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead><tbody>
            {staff.map(s => (
              <tr key={s.id}>
                <td>{s.firstName} {s.lastName}</td>
                <td>{s.email}</td>
                <td>{s.role}</td>
                <td>
                  <Button onClick={() => handleEdit(s)} variant="outline-primary" size="sm" className="me-2">Edit</Button>
                  <Button onClick={() => handleDelete(s.id)} variant="outline-danger" size="sm">Delete</Button>
                </td>
              </tr>))}
          </tbody></Table>
        </Card.Body>
      </Card>
      {/* Modal for add/edit */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton><Modal.Title>{editingUser ? 'Edit User' : 'Add Staff/Admin'}</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSave}>
            <Form.Group className="mb-3">
              <Form.Label>First Name</Form.Label>
              <Form.Control type="text" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Last Name</Form.Label>
              <Form.Control type="text" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="STAFF">Staff</option>
                <option value="ADMIN">Admin</option>
              </Form.Select>
            </Form.Group>
            <Button type="submit" variant="primary">Save</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Staff;
